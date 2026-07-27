import { Body, Controller, Headers, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CaktoWebhookDto } from '../dto/cakto-webhook.dto';
import { WebhookResponseDto } from '../dto/payments-response.dto';
import { CaktoWebhookService } from './cakto-webhook.service';
import { CaktoWebhookRateLimitGuard } from './cakto-webhook-rate-limit.guard';

@ApiTags('Integrations')
@UseGuards(CaktoWebhookRateLimitGuard)
@Controller({ path: 'integrations/cakto/callback', version: '1' })
export class CaktoWebhookController {
  constructor(private readonly caktoWebhookService: CaktoWebhookService) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({ summary: 'Receber webhook da Cakto' })
  @ApiResponse({ status: 200, type: WebhookResponseDto })
  async receiveWebhook(
    @Body() payload: CaktoWebhookDto,
    @Headers('x-cakto-secret') headerSecret: string | undefined,
  ): Promise<WebhookResponseDto> {
    const result = await this.caktoWebhookService.handleWebhook(payload, headerSecret);

    return {
      success: result.success,
      processed: result.processed,
      duplicate: result.duplicate,
    };
  }
}
