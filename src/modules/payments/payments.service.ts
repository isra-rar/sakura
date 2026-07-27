import {
  BadGatewayException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus, Prisma, UserRole, UserStatus } from '@prisma/client';
import { randomUUID } from 'crypto';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { CaktoClient } from './cakto/cakto.client';
import { CreatePaymentDto } from './dto/create-payment.dto';
import {
  CreatePaymentResponseDto,
  PaymentDataDto,
  PaymentResponseDto,
  RefundResponseDto,
} from './dto/payments-response.dto';
import { PaymentsRepository } from './payments.repository';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly caktoClient: CaktoClient,
    private readonly configService: ConfigService,
  ) {}

  async createPayment(
    currentUser: AuthenticatedRequestUser,
    dto: CreatePaymentDto,
  ): Promise<CreatePaymentResponseDto> {
    const user = await this.paymentsRepository.findActiveUserById(currentUser.userId);
    if (!user) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    if (user.status === UserStatus.INACTIVE || user.status === UserStatus.BLOCKED) {
      throw new ForbiddenException('Usuário não pode iniciar pagamento.');
    }

    const productId = this.getRequiredConfig('CAKTO_PRODUCT_ID');
    const offerId = this.getRequiredConfig('CAKTO_OFFER_ID');
    const externalReferenceId = randomUUID();

    const externalOrder = await this.caktoClient.createOrder({
      productId,
      offerId,
      paymentMethod: dto.paymentMethod,
      externalReferenceId,
      customer: {
        name: user.name,
        email: user.email,
      },
    });

    const amount = this.parseAmountToDecimal(externalOrder.amount);

    const payment = await this.paymentsRepository.createPayment({
      userId: user.id,
      externalOrderId: externalOrder.id,
      externalReferenceId,
      productId,
      offerId,
      amount,
      paymentMethod: dto.paymentMethod,
    });

    return {
      success: true,
      data: {
        payment: this.toPaymentDto(payment),
        checkoutUrl: externalOrder.checkoutUrl ?? null,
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

  private getRequiredConfig(key: string): string {
    const value = this.configService.get<string>(key);

    if (!value) {
      throw new InternalServerErrorException(`${key} não configurado.`);
    }

    return value;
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

  private toPaymentDto(payment: {
    id: string;
    status: PaymentStatus;
    paymentMethod: import('@prisma/client').PaymentMethod;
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
      paymentMethod: payment.paymentMethod,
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
