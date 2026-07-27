import { ConfigService } from '@nestjs/config';
import { CaktoAuthService } from './cakto.auth';

describe('CaktoAuthService', () => {
  let service: CaktoAuthService;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(() => {
    configService = {
      get: jest.fn((key: string) => {
        if (key === 'CAKTO_BASE_URL') {
          return 'https://api.cakto.com.br';
        }

        if (key === 'CAKTO_CLIENT_ID') {
          return 'client-id';
        }

        if (key === 'CAKTO_CLIENT_SECRET') {
          return 'client-secret';
        }

        if (key === 'CAKTO_TIMEOUT_MS') {
          return '8000';
        }

        return undefined;
      }),
    } as unknown as jest.Mocked<ConfigService>;

    service = new CaktoAuthService(configService);
  });

  it('deve reutilizar token em memória enquanto válido', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        access_token: 'token-abc',
        expires_in: 36000,
        token_type: 'Bearer',
      }),
    });

    const globalObject = global as unknown as { fetch: typeof fetch };
    globalObject.fetch = fetchMock as unknown as typeof fetch;

    const first = await service.getAccessToken();
    const second = await service.getAccessToken();

    expect(first).toBe('token-abc');
    expect(second).toBe('token-abc');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
