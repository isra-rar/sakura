import { PaymentMethod } from '@prisma/client';

export class CaktoMapper {
  static toExternalPaymentMethod(method: PaymentMethod): string {
    switch (method) {
      case PaymentMethod.PIX:
        return 'pix';
      case PaymentMethod.CREDIT_CARD:
        return 'credit_card';
      case PaymentMethod.BOLETO:
        return 'boleto';
      default:
        return 'pix';
    }
  }
}
