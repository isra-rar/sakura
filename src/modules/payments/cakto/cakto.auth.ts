import {
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DEFAULT_CAKTO_TIMEOUT_MS } from '../constants/payments.constants';
import { CaktoTokenResponse } from './cakto.types';

@Injectable()
export class CaktoAuthService {
  private accessToken: string | null = null;
  private expiresAtMs: number | null = null;

  constructor(private readonly configService: ConfigService) {}

  async getAccessToken(): Promise<string> {
    const now = Date.now();
    if (this.accessToken && this.expiresAtMs && now < this.expiresAtMs - 10000) {
      return this.accessToken;
    }

    const tokenResponse = await this.fetchNewAccessToken();
    this.accessToken = tokenResponse.access_token;
    this.expiresAtMs = now + tokenResponse.expires_in * 1000;
    return this.accessToken;
  }

  private async fetchNewAccessToken(): Promise<CaktoTokenResponse> {
    const baseUrl = this.getRequiredConfig('CAKTO_BASE_URL');
    const clientId = this.getRequiredConfig('CAKTO_CLIENT_ID');
    const clientSecret = this.getRequiredConfig('CAKTO_CLIENT_SECRET');

    const timeoutMs = this.getTimeoutMs();
    const controller = new AbortController();
    const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const body = new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
      });

      const response = await fetch(`${baseUrl}/public_api/token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        console.error('[CaktoAuthService] Erro ao autenticar:', response.status, errorText);
        throw new ServiceUnavailableException('Falha ao autenticar com provedor de pagamentos.');
      }

      const data = (await response.json()) as Partial<CaktoTokenResponse>;
      if (!data.access_token || !data.expires_in || !data.token_type) {
        throw new ServiceUnavailableException('Resposta inválida do provedor de pagamentos.');
      }

      return {
        access_token: data.access_token,
        expires_in: data.expires_in,
        token_type: data.token_type,
        scope: data.scope,
      };
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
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
      throw new InternalServerErrorException(`${key} não configurado.`);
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
