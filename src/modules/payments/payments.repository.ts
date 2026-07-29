import { Injectable } from '@nestjs/common';
import { PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PaymentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createPayment(data: {
    userId: string;
    externalOrderId: string | null;
    externalReferenceId: string;
    productId: string;
    offerId: string;
    amount: Prisma.Decimal;
    paymentMethod: PaymentMethod;
    status: PaymentStatus;
    paymentMethodName: string | null;
    installments: number | null;
    reason: string | null;
    refundReason: string | null;
    cardBrand: string | null;
    cardLastDigits: string | null;
  }) {
    return this.prisma.payment.create({
      data: {
        userId: data.userId,
        externalOrderId: data.externalOrderId,
        externalReferenceId: data.externalReferenceId,
        productId: data.productId,
        offerId: data.offerId,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        status: data.status,
        paymentMethodName: data.paymentMethodName,
        installments: data.installments,
        reason: data.reason,
        refundReason: data.refundReason,
        cardBrand: data.cardBrand,
        cardLastDigits: data.cardLastDigits,
        paidAt: data.status === PaymentStatus.PAID ? new Date() : null,
      },
    });
  }

  async findById(paymentId: string) {
    return this.prisma.payment.findUnique({
      where: { id: paymentId },
    });
  }

  async findByIdAndUser(paymentId: string, userId: string) {
    return this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
      },
    });
  }

  async findByExternalOrderId(externalOrderId: string) {
    return this.prisma.payment.findUnique({
      where: { externalOrderId },
    });
  }

  async findByExternalReferenceId(externalReferenceId: string) {
    return this.prisma.payment.findUnique({
      where: { externalReferenceId },
    });
  }

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
  }

  async createUserForPurchase(data: { name: string; email: string; passwordHash: string }): Promise<{ id: string }> {
    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.passwordHash,
      },
      select: { id: true },
    });
  }

  async updatePaymentStatus(
    paymentId: string,
    status: PaymentStatus,
    data?: { reason: string | null; refundReason: string | null },
  ): Promise<void> {
    const updateData: Prisma.PaymentUpdateInput = {
      status,
      reason: data?.reason ?? undefined,
      refundReason: data?.refundReason ?? undefined,
    };

    if (status === PaymentStatus.PAID) {
      updateData.paidAt = new Date();
    }

    if (status === PaymentStatus.REFUNDED || status === PaymentStatus.CHARGEBACK) {
      updateData.refundedAt = new Date();
    }

    await this.prisma.payment.update({
      where: { id: paymentId },
      data: updateData,
    });
  }

  async grantAccess(userId: string, productId: string): Promise<void> {
    await this.prisma.userAccess.upsert({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      update: {
        isActive: true,
        grantedAt: new Date(),
        revokedAt: null,
      },
      create: {
        userId,
        productId,
        isActive: true,
        grantedAt: new Date(),
      },
    });
  }

  async revokeAccess(userId: string, productId: string): Promise<void> {
    await this.prisma.userAccess.upsert({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      update: {
        isActive: false,
        revokedAt: new Date(),
      },
      create: {
        userId,
        productId,
        isActive: false,
        revokedAt: new Date(),
      },
    });
  }

  async findWebhookEventByExternalId(externalEventId: string) {
    return this.prisma.paymentWebhookEvent.findUnique({
      where: { externalEventId },
    });
  }

  async createWebhookEvent(data: {
    externalEventId: string;
    eventType: string;
    payload: Prisma.InputJsonValue;
    paymentId: string | null;
  }): Promise<boolean> {
    try {
      await this.prisma.paymentWebhookEvent.create({
        data: {
          externalEventId: data.externalEventId,
          eventType: data.eventType,
          payload: data.payload,
          paymentId: data.paymentId,
        },
      });

      return true;
    } catch (error: unknown) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        return false;
      }

      throw error;
    }
  }
}
