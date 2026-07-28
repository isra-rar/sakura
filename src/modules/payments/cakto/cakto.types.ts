export interface CaktoTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
  scope?: string;
}

export interface CaktoCreateOrderRequest {
  productId?: string;
  offerId?: string;
  externalReferenceId: string;
  customer: {
    name: string;
    email: string;
    phone?: string;
    fingerprint?: string;
    docType?: string;
    docNumber?: string;
  };
}

export interface CaktoCreateOrderResponse {
  id: string;
  externalOrderId: string | null;
  productId: string;
  offerId: string;
  refId?: string;
  amount: string | number;
  checkoutUrl?: string;
  paymentUrl?: string;
  status?: string;
}

export interface CaktoOrderResponse {
  id: string;
  refId?: string;
  status?: string;
  amount?: string | number;
}
