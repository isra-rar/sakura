import { PaymentMethod } from '@prisma/client';

export interface CaktoTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
  scope?: string;
}

export interface CaktoCreateOrderRequest {
  productId: string;
  offerId: string;
  paymentMethod: PaymentMethod;
  externalReferenceId: string;
  customer: {
    name: string;
    email: string;
  };
}

export interface CaktoCreateOrderResponse {
  id: string;
  refId?: string;
  amount: string | number;
  checkoutUrl?: string;
}

export interface CaktoOrderResponse {
  id: string;
  refId?: string;
  status?: string;
  amount?: string | number;
}
