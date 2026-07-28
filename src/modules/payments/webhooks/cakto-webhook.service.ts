import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import { createHash, timingSafeEqual } from 'crypto';
import { CaktoWebhookDto } from '../dto/cakto-webhook.dto';
import { CaktoEvent } from '../enums/cakto-event.enum';
import { PaymentsRepository } from '../payments.repository';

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

    const dataObject = this.getDataObject(payload.data);
    const webhookStatus = this.extractWebhookStatus(payload, dataObject);
    const externalOrderId =
      this.getStringValue(dataObject, 'order_id') ??
      this.getStringValue(dataObject, 'id') ??
      this.getNestedStringValue(dataObject, 'product', 'id');
    const externalReferenceId =
      this.getStringValue(dataObject, 'refId') ?? this.getStringValue(dataObject, 'external_reference_id');

    let payment = null;
    if (externalOrderId) {
      payment = await this.paymentsRepository.findByExternalOrderId(externalOrderId);
    }

    if (!payment && externalReferenceId) {
      payment = await this.paymentsRepository.findByExternalReferenceId(externalReferenceId);
    }

    if (payment && this.getStringValue(dataObject, 'checkout')) {
      const checkoutId = this.getStringValue(dataObject, 'checkout');
      if (checkoutId && payment.productId && checkoutId !== payment.externalOrderId) {
        await this.paymentsRepository.attachExternalOrderId(payment.id, externalOrderId ?? checkoutId);
      }
    }

    if (payment && externalOrderId && !payment.externalOrderId) {
      await this.paymentsRepository.attachExternalOrderId(payment.id, externalOrderId);
    }

    if (payment) {
      const paymentMethod = this.extractPaymentMethod(dataObject);
      if (paymentMethod) {
        await this.paymentsRepository.updatePaymentMethod(payment.id, paymentMethod);
      }
    }

    const eventSaved = await this.paymentsRepository.createWebhookEvent({
      externalEventId,
      eventType,
      payload: payload as unknown as Prisma.InputJsonValue,
      paymentId: payment?.id ?? null,
    });

    if (!eventSaved) {
      return {
        success: true,
        processed: false,
        duplicate: true,
      };
    }

    if (!payment) {
      return {
        success: true,
        processed: true,
        duplicate: false,
      };
    }

    const mappedStatus = this.mapWebhookToPaymentStatus(webhookStatus, eventType);
    if (!mappedStatus) {
      return {
        success: true,
        processed: true,
        duplicate: false,
      };
    }

    await this.paymentsRepository.updatePaymentStatus(payment.id, mappedStatus);

    if (mappedStatus === PaymentStatus.PAID) {
      await this.paymentsRepository.grantAccess(payment.userId, payment.productId);
    }

    if (mappedStatus === PaymentStatus.REFUNDED || mappedStatus === PaymentStatus.CHARGEBACK) {
      await this.paymentsRepository.revokeAccess(payment.userId, payment.productId);
    }

    return {
      success: true,
      processed: true,
      duplicate: false,
    };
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
