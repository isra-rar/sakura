import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus, Prisma, UserRole } from '@prisma/client';
import { randomUUID } from 'crypto';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { CaktoClient } from './cakto/cakto.client';
import { CreateCheckoutDto } from './dto/create-payment.dto';
import {
  CreatePaymentResponseDto,
  PaymentDataDto,
  PaymentResponseDto,
  RefundResponseDto,
} from './dto/payments-response.dto';
import { PaymentsRepository } from './payments.repository';

@Injectable()
export class PaymentsService {
  private static readonly DEFAULT_CAKTO_PRODUCT_ID = '93c0e421-6c35-495d-99e4-cc2b88af6faa';

  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly caktoClient: CaktoClient,
    private readonly configService: ConfigService,
  ) {}

  async createCheckoutSession(dto: CreateCheckoutDto): Promise<CreatePaymentResponseDto> {
    const externalReferenceId = randomUUID();
    const configuredProductId = this.resolveConfiguredProductId();

    const checkoutSession = await this.caktoClient.createOrder({
      productId: configuredProductId,
      externalReferenceId,
      customer: {
        name: dto.name,
        email: dto.email,
      },
    });

    console.log('[PaymentsService] Checkout criado com externalReferenceId:', externalReferenceId);

    return {
      success: true,
      data: {
        checkoutUrl: checkoutSession.checkoutUrl ?? null,
        paymentUrl: checkoutSession.paymentUrl ?? null,
        status: checkoutSession.status ?? null,
      },
    };
  }

  async getPaymentById(
    paymentId: string,
    currentUser: AuthenticatedRequestUser,
  ): Promise<PaymentResponseDto> {
    const payment =
      currentUser.role === UserRole.ADMIN
        ? await this.paymentsRepository.findById(paymentId)
        : await this.paymentsRepository.findByIdAndUser(paymentId, currentUser.userId);

    if (!payment) {
      throw new NotFoundException('Pagamento não encontrado.');
    }

    return {
      success: true,
      data: this.toPaymentDto(payment),
    };
  }

  async requestRefund(paymentId: string): Promise<RefundResponseDto> {
    const payment = await this.paymentsRepository.findById(paymentId);

    if (!payment) {
      throw new NotFoundException('Pagamento não encontrado.');
    }

    if (!payment.externalOrderId) {
      throw new ConflictException('Pagamento sem pedido externo associado.');
    }

    if (payment.status !== PaymentStatus.PAID) {
      throw new ConflictException('Apenas pagamentos confirmados podem ser reembolsados.');
    }

    await this.caktoClient.requestRefund(payment.externalOrderId);

    return {
      success: true,
      message: 'Solicitação de reembolso enviada com sucesso.',
    };
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  private resolveConfiguredProductId(): string {
    const idProduto = this.configService.get<string>('CAKTO_ID_PRODUTO') ?? '';
    const productId = this.configService.get<string>('CAKTO_PRODUCT_ID') ?? '';

    if (this.isUuid(idProduto)) {
      return idProduto;
    }

    if (this.isUuid(productId)) {
      return productId;
    }

    return PaymentsService.DEFAULT_CAKTO_PRODUCT_ID;
  }

  private toPaymentDto(payment: {
    id: string;
    status: PaymentStatus;
    amount: Prisma.Decimal;
    productId: string;
    offerId: string;
    externalOrderId: string | null;
    externalReferenceId: string;
    createdAt: Date;
    updatedAt: Date;
  }): PaymentDataDto {
    return {
      id: payment.id,
      status: payment.status,
      amount: payment.amount.toFixed(2),
      productId: payment.productId,
      offerId: payment.offerId,
      externalOrderId: payment.externalOrderId,
      externalReferenceId: payment.externalReferenceId,
      createdAt: payment.createdAt.toISOString(),
      updatedAt: payment.updatedAt.toISOString(),
    };
  }
}
