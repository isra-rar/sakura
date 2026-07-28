import { Injectable } from '@nestjs/common';
import { PaymentMethod, PaymentStatus, Prisma, User } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PaymentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findActiveUserById(userId: string): Promise<Pick<User, 'id' | 'name' | 'email' | 'role' | 'status'> | null> {
    return this.prisma.user.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
      },
    });
  }

  async createPayment(data: {
    userId: string;
    externalOrderId: string | null;
    externalReferenceId: string;
    productId: string;
    offerId: string;
    amount: Prisma.Decimal;
    paymentMethod: PaymentMethod;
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
        status: PaymentStatus.PENDING,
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

  async attachExternalOrderId(paymentId: string, externalOrderId: string): Promise<void> {
    await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        externalOrderId,
      },
    });
  }

  async updatePaymentMethod(paymentId: string, paymentMethod: PaymentMethod): Promise<void> {
    await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        paymentMethod,
      },
    });
  }

  async updatePaymentStatus(paymentId: string, status: PaymentStatus): Promise<void> {
    const updateData: Prisma.PaymentUpdateInput = {
      status,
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
