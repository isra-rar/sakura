import { Injectable } from '@nestjs/common';
import { UserRole, UserStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { AuthMapper } from './mapper/auth.mapper';
import { AuthUserEntity } from './entities/auth-user.entity';

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<AuthUserEntity | null> {
    const user = await this.prisma.user.findFirst({
      where: {
        email,
        deletedAt: null,
      },
    });

    if (!user) {
      return null;
    }

    return AuthMapper.toEntity(user);
  }

  async findById(id: string): Promise<AuthUserEntity | null> {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!user) {
      return null;
    }

    return AuthMapper.toEntity(user);
  }

  async createUser(data: {
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
    status?: UserStatus;
  }): Promise<AuthUserEntity> {
    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.passwordHash,
        role: data.role ?? UserRole.USER,
        status: data.status ?? UserStatus.ACTIVE,
      },
    });

    return AuthMapper.toEntity(user);
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: {
        password: passwordHash,
        mustChangePassword: false,
      },
    });
  }

  async updateAvatar(id: string, avatar: string): Promise<AuthUserEntity> {
    const user = await this.prisma.user.update({
      where: { id },
      data: { avatar },
    });

    return AuthMapper.toEntity(user);
  }

  async completeOnboarding(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: {
        hasCompletedOnboarding: true,
      },
    });
  }

  async setResetPasswordToken(
    id: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: {
        resetPasswordToken: tokenHash,
        resetPasswordExpires: expiresAt,
      },
    });
  }

  async findByResetPasswordTokenHash(tokenHash: string): Promise<AuthUserEntity | null> {
    const user = await this.prisma.user.findFirst({
      where: {
        resetPasswordToken: tokenHash,
        deletedAt: null,
      },
    });

    if (!user) {
      return null;
    }

    return AuthMapper.toEntity(user);
  }

  async findPurchaseAccountPendingFirstAccess(email: string): Promise<AuthUserEntity | null> {
    const user = await this.prisma.user.findFirst({
      where: {
        email,
        deletedAt: null,
        mustChangePassword: true,
        payments: { some: {} },
      },
    });

    if (!user) {
      return null;
    }

    return AuthMapper.toEntity(user);
  }

  async updatePasswordAndClearResetToken(id: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: {
        password: passwordHash,
        mustChangePassword: false,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });
  }
}
