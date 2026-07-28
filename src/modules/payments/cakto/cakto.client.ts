import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DEFAULT_CAKTO_TIMEOUT_MS } from '../constants/payments.constants';
import { CaktoAuthService } from './cakto.auth';
import {
  CaktoCreateOrderRequest,
  CaktoCreateOrderResponse,
  CaktoOrderResponse,
} from './cakto.types';

@Injectable()
export class CaktoClient {
  constructor(
    private readonly caktoAuthService: CaktoAuthService,
    private readonly configService: ConfigService,
  ) {}

  async createOrder(request: CaktoCreateOrderRequest): Promise<CaktoCreateOrderResponse> {
    const productId = request.productId;
    if (!productId) {
      throw new ServiceUnavailableException('CAKTO_PRODUCT_ID não configurado.');
    }

    const productResponse = await this.fetchProductById(productId);
    const selectedProductOffer = this.extractOfferFromProductResponse(productResponse);
    const productAmount = this.getAmountFromProduct(productResponse, selectedProductOffer);
    const productStatus =
      this.getStringValue(selectedProductOffer?.status) ?? this.getStringValue(productResponse.status);

    const checkoutData = await this.resolveCheckoutFromProduct(productId);
    const checkoutUrl = checkoutData.checkoutUrl;
    if (!checkoutUrl) {
      throw new BadGatewayException('Nao foi possivel identificar a URL de checkout da Cakto.');
    }

    const offerId =
      checkoutData.offerId ??
      this.getStringValue(selectedProductOffer?.id) ??
      this.getStringValue(selectedProductOffer?.short_id) ??
      this.extractOfferIdFromCheckoutUrl(checkoutUrl);

    if (!offerId) {
      throw new BadGatewayException('Nao foi possivel identificar a oferta vinculada ao checkout da Cakto.');
    }

    const amount = checkoutData.amount ?? productAmount;
    if (amount === null || amount === undefined) {
      throw new BadGatewayException('Nao foi possivel identificar o valor do produto na Cakto.');
    }

    return {
      id: productId,
      externalOrderId: null,
      productId,
      offerId,
      refId: request.externalReferenceId,
      amount,
      checkoutUrl,
      paymentUrl: checkoutUrl,
      status: checkoutData.status ?? productStatus ?? undefined,
    };
  }

  async getOrder(externalOrderId: string): Promise<CaktoOrderResponse> {
    const response = await this.makeAuthenticatedRequest<Partial<CaktoOrderResponse>>(
      `/public_api/orders/${externalOrderId}/`,
      {
        method: 'GET',
      },
    );

    if (!response.id) {
      throw new BadGatewayException('Resposta inválida ao consultar pedido no provedor de pagamentos.');
    }

    return {
      id: response.id,
      refId: response.refId,
      status: response.status,
      amount: response.amount,
    };
  }

  async requestRefund(externalOrderId: string): Promise<void> {
    await this.makeAuthenticatedRequest('/public_api/orders/' + externalOrderId + '/refund/', {
      method: 'POST',
    });
  }

  private async makeAuthenticatedRequest<T>(
    path: string,
    init: Omit<RequestInit, 'headers'> & { headers?: Record<string, string> },
  ): Promise<T> {
    const baseUrl = this.getRequiredConfig('CAKTO_BASE_URL');
    const accessToken = await this.caktoAuthService.getAccessToken();
    const timeoutMs = this.getTimeoutMs();

    const controller = new AbortController();
    const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${baseUrl}${path}`, {
        ...init,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          ...(init.headers ?? {}),
        },
        signal: controller.signal,
      });

      if (response.status === 401) {
        const errorText = await response.text().catch(() => '');
        console.error('[CaktoClient] Falha de autenticação:', errorText);
        throw new ServiceUnavailableException('Falha de autenticação no provedor de pagamentos.');
      }

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        console.error('[CaktoClient] Erro da Cakto:', response.status, errorText);
        throw new BadGatewayException(
          `Erro ao comunicar com provedor de pagamentos. Detalhes: ${errorText || 'sem corpo da resposta'}`,
        );
      }

      if (response.status === 204) {
        return {} as T;
      }

      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof ServiceUnavailableException || error instanceof BadGatewayException) {
        throw error;
      }

      throw new ServiceUnavailableException('Provedor de pagamentos indisponível.');
    } finally {
      clearTimeout(timeoutHandle);
    }
  }

  private getRequiredConfig(key: string): string {
    const value = this.configService.get<string>(key);
    if (!value) {
      throw new ServiceUnavailableException(`${key} não configurado.`);
    }

    return value;
  }

  private getStringValue(value: unknown): string | null {
    if (typeof value === 'string' && value.length > 0) {
      return value;
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }

    return null;
  }

  private getAmountValueOrNull(response: Partial<any>): number | null {
    const rawAmount = response.price ?? response.amount ?? response.totalAmount ?? response.value;
    if (typeof rawAmount === 'number' && Number.isFinite(rawAmount)) {
      return rawAmount;
    }

    if (typeof rawAmount === 'string') {
      const parsed = Number(rawAmount);
      if (!Number.isNaN(parsed)) {
        return parsed;
      }
    }

    return null;
  }

  private async fetchProductById(productId: string): Promise<Record<string, unknown>> {
    const response = await this.makeAuthenticatedRequest<unknown>(`/public_api/products/${productId}/`, {
      method: 'GET',
    });

    if (!response || typeof response !== 'object') {
      throw new BadGatewayException('Resposta inválida ao consultar produto na Cakto.');
    }

    const responseRecord = response as Record<string, unknown>;
    const nestedProduct = responseRecord.product;
    if (nestedProduct && typeof nestedProduct === 'object') {
      return nestedProduct as Record<string, unknown>;
    }

    return responseRecord;
  }

  private extractOfferFromProductResponse(
    product: Record<string, unknown>,
  ): Record<string, unknown> | null {
    const offers = Array.isArray(product.offers) ? product.offers : [];
    const validOffers = offers.filter(
      (offer): offer is Record<string, unknown> => !!offer && typeof offer === 'object',
    );

    for (const offer of validOffers) {
      if (offer.default === true) {
        return offer;
      }
    }

    return validOffers[0] ?? null;
  }

  private getAmountFromProduct(
    product: Record<string, unknown>,
    offer: Record<string, unknown> | null,
  ): number | null {
    const amountFromOffer = offer ? this.getAmountValueOrNull(offer as Partial<any>) : null;
    if (amountFromOffer !== null) {
      return amountFromOffer;
    }

    return this.getAmountValueOrNull(product as Partial<any>);
  }

  private async resolveCheckoutFromProduct(
    productId: string,
  ): Promise<{ checkoutUrl: string | null; offerId: string | null; amount: number | null; status: string | null }> {
    const checkoutsResponse = await this.makeAuthenticatedRequest<unknown>(
      `/public_api/products/${productId}/checkouts/`,
      {
        method: 'GET',
      },
    );

    const checkouts = this.extractCheckouts(checkoutsResponse);
    const defaultCheckout = this.findDefaultCheckout(checkouts) ?? checkouts[0] ?? null;
    if (!defaultCheckout) {
      return { checkoutUrl: null, offerId: null, amount: null, status: null };
    }

    const checkoutId = this.getStringValue(defaultCheckout.id) ?? this.getStringValue(defaultCheckout.short_id);
    const detailedCheckout = checkoutId
      ? await this.fetchCheckoutDetails(productId, checkoutId)
      : defaultCheckout;

    const offerId = this.extractOfferIdFromCheckout(detailedCheckout);
    const status = this.getStringValue(detailedCheckout.status);

    if (offerId) {
      return {
        checkoutUrl: `https://pay.cakto.com.br/${offerId}`,
        offerId,
        amount: null,
        status,
      };
    }

    const directCheckoutUrl =
      this.getStringValue(detailedCheckout.url) ??
      this.getStringValue(detailedCheckout.checkout_url) ??
      this.getStringValue(defaultCheckout.url) ??
      this.getStringValue(defaultCheckout.checkout_url);

    return {
      checkoutUrl: directCheckoutUrl,
      offerId: directCheckoutUrl ? this.extractOfferIdFromCheckoutUrl(directCheckoutUrl) : null,
      amount: null,
      status,
    };
  }

  private async fetchCheckoutDetails(productId: string, checkoutId: string): Promise<Record<string, unknown>> {
    const detailsResponse = await this.makeAuthenticatedRequest<unknown>(
      `/public_api/products/${productId}/checkouts/${checkoutId}/`,
      {
        method: 'GET',
      },
    );

    if (detailsResponse && typeof detailsResponse === 'object') {
      const detailsAsRecord = detailsResponse as Record<string, unknown>;
      const nestedCheckout = detailsAsRecord.checkout;
      if (nestedCheckout && typeof nestedCheckout === 'object') {
        return nestedCheckout as Record<string, unknown>;
      }

      return detailsAsRecord;
    }

    return {};
  }

  private extractCheckouts(response: unknown): Array<Record<string, unknown>> {
    if (Array.isArray(response)) {
      return response.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object');
    }

    if (!response || typeof response !== 'object') {
      return [];
    }

    const responseRecord = response as Record<string, unknown>;
    const checkouts = responseRecord.results ?? responseRecord.checkouts ?? responseRecord.data;
    if (!Array.isArray(checkouts)) {
      return [];
    }

    return checkouts.filter(
      (item): item is Record<string, unknown> => !!item && typeof item === 'object',
    );
  }

  private findDefaultCheckout(
    checkouts: Array<Record<string, unknown>>,
  ): Record<string, unknown> | null {
    for (const checkout of checkouts) {
      if (checkout.default === true) {
        return checkout;
      }
    }

    return null;
  }

  private extractOfferIdFromCheckout(checkout: Record<string, unknown>): string | null {
    const offers = Array.isArray(checkout.offers) ? checkout.offers : [];

    for (const offer of offers) {
      if (typeof offer === 'string' && offer.length > 0) {
        return offer;
      }

      if (offer && typeof offer === 'object') {
        const offerRecord = offer as Record<string, unknown>;
        const offerId = this.getStringValue(offerRecord.id) ?? this.getStringValue(offerRecord.short_id);
        if (offerId) {
          return offerId;
        }
      }
    }

    return null;
  }

  private extractOfferIdFromCheckoutUrl(checkoutUrl: string): string | null {
    try {
      const parsedUrl = new URL(checkoutUrl);
      const parts = parsedUrl.pathname
        .split('/')
        .map((part) => part.trim())
        .filter((part) => part.length > 0);

      if (parts.length === 0) {
        return null;
      }

      const slug = parts[parts.length - 1];
      const separatorIndex = slug.indexOf('_');
      if (separatorIndex > 0) {
        return slug.slice(0, separatorIndex);
      }

      return slug;
    } catch {
      return null;
    }
  }

  private getTimeoutMs(): number {
    const rawValue = this.configService.get<string>('CAKTO_TIMEOUT_MS');
    const parsedValue = Number(rawValue);

    if (!rawValue || Number.isNaN(parsedValue) || parsedValue <= 0) {
      return DEFAULT_CAKTO_TIMEOUT_MS;
    }

    return parsedValue;
  }
}
