import { ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import { PaymentsRepository } from '../payments.repository';
import { CaktoWebhookService } from './cakto-webhook.service';

describe('CaktoWebhookService', () => {
  let service: CaktoWebhookService;
  let repository: jest.Mocked<PaymentsRepository>;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(() => {
    repository = {
      findActiveUserById: jest.fn(),
      createPayment: jest.fn(),
      findById: jest.fn(),
      findByIdAndUser: jest.fn(),
      findByExternalOrderId: jest.fn(),
      findByExternalReferenceId: jest.fn(),
      updatePaymentStatus: jest.fn(),
      grantAccess: jest.fn(),
      revokeAccess: jest.fn(),
      createWebhookEvent: jest.fn(),
    } as unknown as jest.Mocked<PaymentsRepository>;

    configService = {
      get: jest.fn((key: string) => {
        if (key === 'CAKTO_WEBHOOK_SECRET') {
          return 'secret-123';
        }

        return undefined;
      }),
    } as unknown as jest.Mocked<ConfigService>;

    service = new CaktoWebhookService(repository, configService);
  });

  it('deve ignorar evento duplicado de webhook', async () => {
    repository.findByExternalOrderId.mockResolvedValue(null);
    repository.findByExternalReferenceId.mockResolvedValue(null);
    repository.createWebhookEvent.mockResolvedValue(false);

    const result = await service.handleWebhook(
      {
        id: 'event-1',
        event: 'purchase_approved',
        data: { order_id: 'order-1' },
      },
      'secret-123',
    );

    expect(result.success).toBe(true);
    expect(result.duplicate).toBe(true);
    expect(result.processed).toBe(false);
  });

  it('deve processar purchase_approved e liberar acesso', async () => {
    repository.findByExternalOrderId.mockResolvedValue({
      id: 'payment-id',
      userId: 'user-id',
      externalOrderId: 'order-1',
      externalReferenceId: 'ref-1',
      productId: 'product-001',
      offerId: 'offer-001',
      amount: new Prisma.Decimal('29.90'),
      status: PaymentStatus.PENDING,
      paymentMethod: PaymentMethod.PIX,
      paidAt: null,
      refundedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repository.createWebhookEvent.mockResolvedValue(true);

    const result = await service.handleWebhook(
      {
        id: 'event-2',
        event: 'purchase_approved',
        data: { order_id: 'order-1' },
      },
      'secret-123',
    );

    expect(result.success).toBe(true);
    expect(result.processed).toBe(true);
    expect(repository.updatePaymentStatus).toHaveBeenCalledWith('payment-id', PaymentStatus.PAID);
    expect(repository.grantAccess).toHaveBeenCalledWith('user-id', 'product-001');
  });

  it('deve rejeitar webhook com secret inválido', async () => {
    await expect(
      service.handleWebhook(
        {
          event: 'purchase_approved',
          data: { order_id: 'order-1' },
        },
        'secret-invalido',
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('deve falhar quando secret de webhook não estiver configurado', async () => {
    configService.get.mockReturnValue(undefined);

    await expect(
      service.handleWebhook(
        {
          event: 'purchase_approved',
          data: { order_id: 'order-1' },
        },
        'secret-123',
      ),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
