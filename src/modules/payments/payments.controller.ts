import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { CreatePaymentDto } from './dto/create-payment.dto';
import {
  CreatePaymentResponseDto,
  PaymentResponseDto,
  RefundResponseDto,
} from './dto/payments-response.dto';
import { PaymentsService } from './payments.service';

@ApiTags('Checkout')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'checkout/session', version: '1' })
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Iniciar checkout autenticado' })
  @ApiBody({ type: CreatePaymentDto })
  @ApiResponse({ status: 201, type: CreatePaymentResponseDto })
  async createPayment(
    @CurrentUser() currentUser: AuthenticatedRequestUser,
    @Body() dto: CreatePaymentDto,
  ): Promise<CreatePaymentResponseDto> {
    return this.paymentsService.createPayment(currentUser, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar checkout por ID' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, type: PaymentResponseDto })
  async getPaymentById(
    @Param('id') paymentId: string,
    @CurrentUser() currentUser: AuthenticatedRequestUser,
  ): Promise<PaymentResponseDto> {
    return this.paymentsService.getPaymentById(paymentId, currentUser);
  }

  @Post(':id/refund')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Solicitar reversão de checkout (ADMIN)' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 201, type: RefundResponseDto })
  async requestRefund(@Param('id') paymentId: string): Promise<RefundResponseDto> {
    return this.paymentsService.requestRefund(paymentId);
  }
}
