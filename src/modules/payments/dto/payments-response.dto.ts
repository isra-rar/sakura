import { ApiProperty } from '@nestjs/swagger';
import { PaymentStatus } from '@prisma/client';

export class PaymentDataDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ enum: PaymentStatus })
  status!: PaymentStatus;

  @ApiProperty({ example: '29.90' })
  amount!: string;

  @ApiProperty()
  productId!: string;

  @ApiProperty()
  offerId!: string;

  @ApiProperty({ nullable: true })
  externalOrderId!: string | null;

  @ApiProperty()
  externalReferenceId!: string;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;
}

export class CreatePaymentResultDto {
  @ApiProperty({ type: PaymentDataDto })
  payment!: PaymentDataDto;

  @ApiProperty({ nullable: true })
  checkoutUrl!: string | null;

  @ApiProperty({ nullable: true })
  paymentUrl!: string | null;

  @ApiProperty({ nullable: true })
  status!: string | null;
}

export class PaymentResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: PaymentDataDto })
  data!: PaymentDataDto;
}

export class CreatePaymentResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: CreatePaymentResultDto })
  data!: CreatePaymentResultDto;
}

export class RefundResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: 'Solicitação de reembolso enviada com sucesso.' })
  message!: string;
}

export class WebhookResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: true })
  processed!: boolean;

  @ApiProperty({ example: false })
  duplicate!: boolean;
}
