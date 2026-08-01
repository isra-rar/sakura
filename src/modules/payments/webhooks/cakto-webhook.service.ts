import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import { CaktoWebhookDto } from '../dto/cakto-webhook.dto';
import { CaktoEvent } from '../enums/cakto-event.enum';
import { PaymentsRepository } from '../payments.repository';

const GENERATED_PASSWORD_LENGTH = 12;
const BCRYPT_SALT_ROUNDS = 12;

@Injectable()
export class CaktoWebhookService {
  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly configService: ConfigService,
  ) {}

  async handleWebhook(
    payload: CaktoWebhookDto,
    headerSecret: string | undefined,
  ): Promise<{ success: true; processed: boolean; duplicate: boolean }> {
    this.validateWebhookSecret(payload.secret, headerSecret);

    const eventType = this.extractEventType(payload);
    const externalEventId = this.extractExternalEventId(payload);

    const existingEvent = await this.paymentsRepository.findWebhookEventByExternalId(externalEventId);
    if (existingEvent) {
      return {
        success: true,
        processed: false,
        duplicate: true,
      };
    }

    const dataObject = this.getDataObject(payload.data);
    const webhookStatus = this.extractWebhookStatus(payload, dataObject);
    const externalOrderId =
      this.getStringValue(dataObject, 'order_id') ??
      this.getStringValue(dataObject, 'id') ??
      this.getNestedStringValue(dataObject, 'product', 'id');
    const externalReferenceId =
      this.getStringValue(dataObject, 'refId') ??
      this.getStringValue(dataObject, 'external_reference_id') ??
      this.getStringValue(dataObject, 'externalReferenceId');

    const productId = this.getNestedStringValue(dataObject, 'product', 'id') ?? this.getStringValue(dataObject, 'productId');
    const offerId = this.getNestedStringValue(dataObject, 'offer', 'id') ?? this.getStringValue(dataObject, 'offerId');
    const amount = this.extractAmount(dataObject);
    const customerEmail = this.extractCustomerEmail(dataObject);
    const customerName = this.extractCustomerName(dataObject);
    const paymentMethod = this.extractPaymentMethod(dataObject);
    const mappedStatus = this.mapWebhookToPaymentStatus(webhookStatus, eventType);
    const paymentMethodName = this.getStringValue(dataObject, 'paymentMethodName');
    const installments = this.extractInstallments(dataObject);
    const reason = this.getStringValue(dataObject, 'reason');
    const refundReason = this.getStringValue(dataObject, 'refund_reason');
    const cardBrand = this.getNestedStringValue(dataObject, 'card', 'brand');
    const cardLastDigits = this.getNestedStringValue(dataObject, 'card', 'lastDigits');


    let payment = null;
    if (externalOrderId) {
      payment = await this.paymentsRepository.findByExternalOrderId(externalOrderId);
    }

    if (!payment && externalReferenceId) {
      payment = await this.paymentsRepository.findByExternalReferenceId(externalReferenceId);
    }

    const isPurchaseApproved = eventType === CaktoEvent.PURCHASE_APPROVED;
    const isPurchaseRefused = eventType === CaktoEvent.PURCHASE_REFUSED;

    if (
      !payment &&
      mappedStatus &&
      (isPurchaseApproved || isPurchaseRefused) &&
      customerEmail &&
      productId &&
      offerId &&
      amount !== null
    ) {
      const userId = await this.findOrCreateUserForPurchase(customerEmail, customerName ?? customerEmail);

      payment = await this.paymentsRepository.createPayment({
        userId,
        externalOrderId: externalOrderId ?? null,
        externalReferenceId: externalReferenceId ?? externalEventId,
        productId,
        offerId,
        amount: new Prisma.Decimal(amount.toFixed(2)),
        paymentMethod: paymentMethod ?? PaymentMethod.PIX,
        status: mappedStatus,
        paymentMethodName,
        installments,
        reason,
        refundReason,
        cardBrand,
        cardLastDigits,
      });


      if (isPurchaseApproved) {
        await this.paymentsRepository.grantAccess(userId, productId);
      }
    } else if (payment && mappedStatus && mappedStatus !== payment.status) {
      await this.paymentsRepository.updatePaymentStatus(payment.id, mappedStatus, {
        reason,
        refundReason,
      });

      const isRefundOrChargeback = eventType === CaktoEvent.REFUND || eventType === CaktoEvent.CHARGEBACK;

      if (isRefundOrChargeback) {
        await this.paymentsRepository.revokeAccess(payment.userId, payment.productId);
      }
    }

    await this.paymentsRepository.createWebhookEvent({
      externalEventId,
      eventType,
      payload: payload as unknown as Prisma.InputJsonValue,
      paymentId: payment?.id ?? null,
    });

    return {
      success: true,
      processed: true,
      duplicate: false,
    };
  }

  private async findOrCreateUserForPurchase(email: string, name: string): Promise<string> {
    const existingUser = await this.paymentsRepository.findUserByEmail(email);
    if (existingUser) {
      return existingUser.id;
    }

    // Placeholder interno; nunca enviado ao usuário. Primeiro acesso ocorre via POST /auth/first-access.
    const generatedPassword = randomBytes(GENERATED_PASSWORD_LENGTH)
      .toString('base64')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, GENERATED_PASSWORD_LENGTH);
    const passwordHash = await bcrypt.hash(generatedPassword, BCRYPT_SALT_ROUNDS);

    const createdUser = await this.paymentsRepository.createUserForPurchase({
      name,
      email,
      passwordHash,
    });

    return createdUser.id;
  }

  private mapEventToPaymentStatus(eventType: string): PaymentStatus | null {
    switch (eventType) {
      case CaktoEvent.PURCHASE_APPROVED:
        return PaymentStatus.PAID;
      case CaktoEvent.PURCHASE_REFUSED:
        return PaymentStatus.FAILED;
      case CaktoEvent.PIX_GERADO:
        return PaymentStatus.PENDING;
      case CaktoEvent.REFUND:
        return PaymentStatus.REFUNDED;
      case CaktoEvent.CHARGEBACK:
        return PaymentStatus.CHARGEBACK;
      default:
        return null;
    }
  }

  private mapWebhookToPaymentStatus(webhookStatus: string | null, eventType: string): PaymentStatus | null {
    if (webhookStatus) {
      switch (webhookStatus) {
        case 'paid':
        case 'approved':
        case 'confirmed':
          return PaymentStatus.PAID;
        case 'pending':
        case 'processing':
        case 'waiting_payment':
          return PaymentStatus.PENDING;
        case 'refunded':
        case 'refund':
          return PaymentStatus.REFUNDED;
        case 'chargedback':
        case 'chargeback':
          return PaymentStatus.CHARGEBACK;
        case 'canceled':
        case 'cancelled':
          return PaymentStatus.CANCELED;
        case 'refused':
        case 'failed':
          return PaymentStatus.FAILED;
        default:
          break;
      }
    }

    return this.mapEventToPaymentStatus(eventType);
  }

  private validateWebhookSecret(payloadSecret: string | undefined, headerSecret: string | undefined): void {
    const configuredSecret = this.configService.get<string>('CAKTO_WEBHOOK_SECRET');
    if (!configuredSecret) {
      throw new InternalServerErrorException('CAKTO_WEBHOOK_SECRET não configurado.');
    }

    const informedSecret = headerSecret ?? payloadSecret;
    if (!informedSecret || !this.secretsMatch(informedSecret, configuredSecret)) {
      throw new ForbiddenException('Webhook não autorizado.');
    }
  }

  private secretsMatch(input: string, expected: string): boolean {
    const inputBuffer = Buffer.from(input);
    const expectedBuffer = Buffer.from(expected);

    if (inputBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return timingSafeEqual(inputBuffer, expectedBuffer);
  }

  private extractEventType(payload: CaktoWebhookDto): string {
    const eventType = payload.event ?? payload.type;
    if (!eventType) {
      return 'unknown';
    }

    return eventType;
  }

  private extractExternalEventId(payload: CaktoWebhookDto): string {
    if (payload.externalEventId) {
      return payload.externalEventId;
    }

    if (payload.id) {
      return payload.id;
    }

    const serialized = JSON.stringify(payload);
    return createHash('sha256').update(serialized).digest('hex');
  }

  private extractWebhookStatus(payload: CaktoWebhookDto, data: Record<string, unknown>): string | null {
    const topLevelStatus = this.getStringValueFromObject(payload as unknown as Record<string, unknown>, 'status');
    if (topLevelStatus) {
      return topLevelStatus.toLowerCase();
    }

    const dataStatus = this.getStringValue(data, 'status');
    if (dataStatus) {
      return dataStatus.toLowerCase();
    }

    return null;
  }

  private getDataObject(data: Record<string, unknown> | undefined): Record<string, unknown> {
    if (!data || typeof data !== 'object') {
      return {};
    }

    return data;
  }

  private getStringValue(source: Record<string, unknown>, key: string): string | null {
    const value = source[key];
    if (typeof value !== 'string' || value.length === 0) {
      return null;
    }

    return value;
  }

  private getStringValueFromObject(source: Record<string, unknown>, key: string): string | null {
    return this.getStringValue(source, key);
  }

  private getNestedStringValue(
    source: Record<string, unknown>,
    parentKey: string,
    childKey: string,
  ): string | null {
    const parentValue = source[parentKey];
    if (!parentValue || typeof parentValue !== 'object') {
      return null;
    }

    return this.getStringValue(parentValue as Record<string, unknown>, childKey);
  }

  private extractCustomerEmail(data: Record<string, unknown>): string | null {
    const customer = data.customer;
    if (!customer || typeof customer !== 'object') {
      return null;
    }

    return this.getStringValue(customer as Record<string, unknown>, 'email');
  }

  private extractCustomerName(data: Record<string, unknown>): string | null {
    const customer = data.customer;
    if (!customer || typeof customer !== 'object') {
      return null;
    }

    return this.getStringValue(customer as Record<string, unknown>, 'name');
  }

  private extractAmount(data: Record<string, unknown>): number | null {
    const candidates = ['amount', 'baseAmount', 'totalAmount', 'price', 'value'];

    for (const candidate of candidates) {
      const rawValue = data[candidate];
      if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
        return rawValue;
      }

      if (typeof rawValue === 'string') {
        const parsed = Number(rawValue);
        if (!Number.isNaN(parsed)) {
          return parsed;
        }
      }
    }

    return null;
  }

  private extractInstallments(data: Record<string, unknown>): number | null {
    const rawValue = data.installments;
    if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
      return rawValue;
    }

    if (typeof rawValue === 'string') {
      const parsed = Number(rawValue);
      if (!Number.isNaN(parsed)) {
        return parsed;
      }
    }

    return null;
  }

  private extractPaymentMethod(data: Record<string, unknown>): PaymentMethod | null {
    const rawValue =
      this.getStringValue(data, 'payment_method') ??
      this.getStringValue(data, 'paymentMethod') ??
      this.getStringValue(data, 'method');

    if (!rawValue) {
      return null;
    }

    const normalized = rawValue.toLowerCase();

    if (normalized === 'pix') {
      return PaymentMethod.PIX;
    }

    if (normalized === 'boleto') {
      return PaymentMethod.BOLETO;
    }

    if (
      normalized === 'credit_card' ||
      normalized === 'creditcard' ||
      normalized === 'cartao' ||
      normalized === 'cartao_credito' ||
      normalized === 'cartao_de_credito'
    ) {
      return PaymentMethod.CREDIT_CARD;
    }

    return null;
  }
}
