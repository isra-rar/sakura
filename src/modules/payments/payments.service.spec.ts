import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentMethod, PaymentStatus, Prisma, UserRole, UserStatus } from '@prisma/client';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { CaktoClient } from './cakto/cakto.client';
import { PaymentsRepository } from './payments.repository';
import { PaymentsService } from './payments.service';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let repository: jest.Mocked<PaymentsRepository>;
  let caktoClient: jest.Mocked<CaktoClient>;
  let configService: jest.Mocked<ConfigService>;

  const currentUser: AuthenticatedRequestUser = {
    userId: 'user-id',
    email: 'user@email.com',
    role: UserRole.USER,
  };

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

    caktoClient = {
      createOrder: jest.fn(),
      getOrder: jest.fn(),
      requestRefund: jest.fn(),
    } as unknown as jest.Mocked<CaktoClient>;

    configService = {
      get: jest.fn((key: string) => {
        if (key === 'CAKTO_PRODUCT_ID') {
          return 'product-001';
        }

        if (key === 'CAKTO_OFFER_ID') {
          return 'offer-001';
        }

        return undefined;
      }),
    } as unknown as jest.Mocked<ConfigService>;

    service = new PaymentsService(repository, caktoClient, configService);
  });

  it('deve criar pagamento pendente com dados retornados pela Cakto', async () => {
    repository.findActiveUserById.mockResolvedValue({
      id: 'user-id',
      name: 'Maria',
      email: 'maria@email.com',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
    });

    caktoClient.createOrder.mockResolvedValue({
      id: 'cakto-order-1',
      amount: '29.90',
      checkoutUrl: 'https://checkout.cakto.com/order/1',
    });

    repository.createPayment.mockResolvedValue({
      id: 'payment-id',
      userId: 'user-id',
      externalOrderId: 'cakto-order-1',
      externalReferenceId: 'ref-1',
      productId: 'product-001',
      offerId: 'offer-001',
      amount: new Prisma.Decimal('29.90'),
      status: PaymentStatus.PENDING,
      paymentMethod: PaymentMethod.PIX,
      paidAt: null,
      refundedAt: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    });

    const result = await service.createPayment(currentUser, { paymentMethod: PaymentMethod.PIX });

    expect(result.success).toBe(true);
    expect(result.data.payment.status).toBe(PaymentStatus.PENDING);
    expect(result.data.checkoutUrl).toBe('https://checkout.cakto.com/order/1');
  });

  it('deve bloquear criação de pagamento para usuário inativo', async () => {
    repository.findActiveUserById.mockResolvedValue({
      id: 'user-id',
      name: 'Maria',
      email: 'maria@email.com',
      role: UserRole.USER,
      status: UserStatus.INACTIVE,
    });

    await expect(service.createPayment(currentUser, { paymentMethod: PaymentMethod.PIX })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('deve impedir consulta de pagamento inexistente', async () => {
    repository.findByIdAndUser.mockResolvedValue(null);

    await expect(service.getPaymentById('missing', currentUser)).rejects.toThrow(NotFoundException);
  });

  it('deve solicitar reembolso somente para pagamento PAID', async () => {
    repository.findById.mockResolvedValue({
      id: 'payment-id',
      userId: 'user-id',
      externalOrderId: 'order-id',
      externalReferenceId: 'ref-id',
      productId: 'product-001',
      offerId: 'offer-001',
      amount: new Prisma.Decimal('29.90'),
      status: PaymentStatus.PAID,
      paymentMethod: PaymentMethod.PIX,
      paidAt: new Date(),
      refundedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.requestRefund('payment-id');

    expect(result.success).toBe(true);
    expect(caktoClient.requestRefund).toHaveBeenCalledWith('order-id');
  });

  it('deve rejeitar reembolso para pagamento não confirmado', async () => {
    repository.findById.mockResolvedValue({
      id: 'payment-id',
      userId: 'user-id',
      externalOrderId: 'order-id',
      externalReferenceId: 'ref-id',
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

    await expect(service.requestRefund('payment-id')).rejects.toThrow(ConflictException);
  });

  it('deve falhar ao iniciar pagamento para usuário inexistente', async () => {
    repository.findActiveUserById.mockResolvedValue(null);

    await expect(service.createPayment(currentUser, { paymentMethod: PaymentMethod.PIX })).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
