import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DEFAULT_CAKTO_TIMEOUT_MS } from '../constants/payments.constants';
import { CaktoMapper } from './cakto.mapper';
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
    const payload = {
      product_id: request.productId,
      offer_id: request.offerId,
      payment_method: CaktoMapper.toExternalPaymentMethod(request.paymentMethod),
      refId: request.externalReferenceId,
      customer: {
        name: request.customer.name,
        email: request.customer.email,
      },
    };

    const response = await this.makeAuthenticatedRequest<Partial<CaktoCreateOrderResponse>>(
      '/public_api/orders/',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );

    if (!response.id || (response.amount === undefined || response.amount === null)) {
      throw new BadGatewayException('Resposta inválida ao criar pedido no provedor de pagamentos.');
    }

    return {
      id: response.id,
      refId: response.refId,
      amount: response.amount,
      checkoutUrl: response.checkoutUrl,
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
        throw new ServiceUnavailableException('Falha de autenticação no provedor de pagamentos.');
      }

      if (!response.ok) {
        throw new BadGatewayException('Erro ao comunicar com provedor de pagamentos.');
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

  private getTimeoutMs(): number {
    const rawValue = this.configService.get<string>('CAKTO_TIMEOUT_MS');
    const parsedValue = Number(rawValue);

    if (!rawValue || Number.isNaN(parsedValue) || parsedValue <= 0) {
      return DEFAULT_CAKTO_TIMEOUT_MS;
    }

    return parsedValue;
  }
}
