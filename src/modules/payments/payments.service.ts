import {
  BadGatewayException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentMethod, PaymentStatus, Prisma, UserRole, UserStatus } from '@prisma/client';
import { randomUUID } from 'crypto';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { CaktoClient } from './cakto/cakto.client';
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

  async createPayment(
    currentUser: AuthenticatedRequestUser,
  ): Promise<CreatePaymentResponseDto> {
    const user = await this.paymentsRepository.findActiveUserById(currentUser.userId);
    if (!user) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    if (user.status === UserStatus.INACTIVE || user.status === UserStatus.BLOCKED) {
      throw new ForbiddenException('Usuário não pode iniciar pagamento.');
    }

    const externalReferenceId = randomUUID();
    const configuredProductId = this.resolveConfiguredProductId();

    const checkoutSession = await this.caktoClient.createOrder({
      productId: configuredProductId,
      externalReferenceId,
      customer: {
        name: user.name,
        email: user.email,
      },
    });

    const productId = checkoutSession.productId || configuredProductId;
    const offerId = checkoutSession.offerId;

    if (!productId || !offerId) {
      throw new BadGatewayException('Não foi possível identificar produto/oferta no checkout da Cakto.');
    }

    const amount = this.parseAmountToDecimal(checkoutSession.amount);

    const payment = await this.paymentsRepository.createPayment({
      userId: user.id,
      externalOrderId: checkoutSession.externalOrderId,
      externalReferenceId,
      productId,
      offerId,
      amount,
      paymentMethod: PaymentMethod.PIX,
    });

    return {
      success: true,
      data: {
        payment: this.toPaymentDto(payment),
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

  private parseAmountToDecimal(amount: string | number): Prisma.Decimal {
    if (typeof amount === 'number') {
      return new Prisma.Decimal(amount.toFixed(2));
    }

    const parsed = Number(amount);
    if (Number.isNaN(parsed)) {
      throw new BadGatewayException('Valor financeiro inválido retornado pelo provedor.');
    }

    return new Prisma.Decimal(parsed.toFixed(2));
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
