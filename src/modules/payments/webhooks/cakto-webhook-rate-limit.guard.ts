import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface RateBucket {
  count: number;
  startedAt: number;
}

@Injectable()
export class CaktoWebhookRateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, RateBucket>();
  private static readonly WINDOW_MS = 60_000;
  private static readonly DEFAULT_LIMIT = 30;

  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      ip?: string;
      headers?: Record<string, string | string[] | undefined>;
    }>();

    const identifier = this.extractIdentifier(request);
    const now = Date.now();
    const current = this.buckets.get(identifier);

    if (!current || now - current.startedAt > CaktoWebhookRateLimitGuard.WINDOW_MS) {
      this.buckets.set(identifier, {
        count: 1,
        startedAt: now,
      });
      return true;
    }

    const maxAllowed = this.getLimitPerMinute();
    if (current.count >= maxAllowed) {
      throw new HttpException('Limite de requisições excedido.', HttpStatus.TOO_MANY_REQUESTS);
    }

    current.count += 1;
    this.buckets.set(identifier, current);
    return true;
  }

  private extractIdentifier(request: {
    ip?: string;
    headers?: Record<string, string | string[] | undefined>;
  }): string {
    const forwarded = request.headers?.['x-forwarded-for'];

    if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
      const first = forwarded.split(',')[0]?.trim();
      if (first) {
        return first;
      }
    }

    if (Array.isArray(forwarded) && forwarded.length > 0 && forwarded[0]) {
      return forwarded[0];
    }

    return request.ip ?? 'unknown';
  }

  private getLimitPerMinute(): number {
    const configured = this.configService.get<string>('CAKTO_WEBHOOK_RATE_LIMIT_PER_MINUTE');
    const parsed = Number(configured);

    if (!configured || Number.isNaN(parsed) || parsed <= 0) {
      return CaktoWebhookRateLimitGuard.DEFAULT_LIMIT;
    }

    return parsed;
  }
}
