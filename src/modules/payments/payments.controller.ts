import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { CreateCheckoutDto } from './dto/create-payment.dto';
import {
  CreatePaymentResponseDto,
  PaymentResponseDto,
  RefundResponseDto,
} from './dto/payments-response.dto';
import { PaymentsService } from './payments.service';

@ApiTags('Checkout')
@Controller({ path: 'checkout/session', version: '1' })
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @ApiResponse({ status: 201, type: CreatePaymentResponseDto })
  async createPayment(@Body() dto: CreateCheckoutDto): Promise<CreatePaymentResponseDto> {
    return this.paymentsService.createCheckoutSession(dto);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiResponse({ status: 200, type: PaymentResponseDto })
  async getPaymentById(
    @Param('id') paymentId: string,
    @CurrentUser() currentUser: AuthenticatedRequestUser,
  ): Promise<PaymentResponseDto> {
    return this.paymentsService.getPaymentById(paymentId, currentUser);
  }

  @Post(':id/refund')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiResponse({ status: 201, type: RefundResponseDto })
  async requestRefund(@Param('id') paymentId: string): Promise<RefundResponseDto> {
    return this.paymentsService.requestRefund(paymentId);
  }
}
