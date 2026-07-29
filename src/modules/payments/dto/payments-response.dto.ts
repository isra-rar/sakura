import { ApiProperty } from '@nestjs/swagger';
import { PaymentStatus } from '@prisma/client';

export class PaymentDataDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  status!: PaymentStatus;

  @ApiProperty()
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
  @ApiProperty({ nullable: true })
  checkoutUrl!: string | null;

  @ApiProperty({ nullable: true })
  paymentUrl!: string | null;

  @ApiProperty({ nullable: true })
  status!: string | null;
}

export class PaymentResponseDto {
  @ApiProperty()
  success!: boolean;

  @ApiProperty({ type: PaymentDataDto })
  data!: PaymentDataDto;
}

export class CreatePaymentResponseDto {
  @ApiProperty()
  success!: boolean;

  @ApiProperty({ type: CreatePaymentResultDto })
  data!: CreatePaymentResultDto;
}

export class RefundResponseDto {
  @ApiProperty()
  success!: boolean;

  @ApiProperty()
  message!: string;
}

export class WebhookResponseDto {
  @ApiProperty()
  success!: boolean;

  @ApiProperty()
  processed!: boolean;

  @ApiProperty()
  duplicate!: boolean;
}
