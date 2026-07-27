import { Module } from '@nestjs/common';
import { CaktoAuthService } from './cakto/cakto.auth';
import { CaktoClient } from './cakto/cakto.client';
import { PaymentsController } from './payments.controller';
import { PaymentsRepository } from './payments.repository';
import { PaymentsService } from './payments.service';
import { CaktoWebhookController } from './webhooks/cakto-webhook.controller';
import { CaktoWebhookRateLimitGuard } from './webhooks/cakto-webhook-rate-limit.guard';
import { CaktoWebhookService } from './webhooks/cakto-webhook.service';

@Module({
  controllers: [PaymentsController, CaktoWebhookController],
  providers: [
    PaymentsRepository,
    PaymentsService,
    CaktoAuthService,
    CaktoClient,
    CaktoWebhookService,
    CaktoWebhookRateLimitGuard,
  ],
})
export class PaymentsModule {}
