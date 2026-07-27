import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus, Prisma } from '@prisma/client';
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
    const externalOrderId = this.getStringValue(dataObject, 'order_id') ?? this.getStringValue(dataObject, 'id');
    const externalReferenceId =
      this.getStringValue(dataObject, 'refId') ?? this.getStringValue(dataObject, 'external_reference_id');

    let payment = null;
    if (externalOrderId) {
      payment = await this.paymentsRepository.findByExternalOrderId(externalOrderId);
    }

    if (!payment && externalReferenceId) {
      payment = await this.paymentsRepository.findByExternalReferenceId(externalReferenceId);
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

    const mappedStatus = this.mapEventToPaymentStatus(eventType);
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
}
