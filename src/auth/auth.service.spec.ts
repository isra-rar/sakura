import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { AuthUserEntity } from './entities/auth-user.entity';

describe('AuthService', () => {
  let service: AuthService;
  let authRepository: jest.Mocked<AuthRepository>;

  const buildUser = (overrides: Partial<AuthUserEntity> = {}): AuthUserEntity =>
    new AuthUserEntity({
      id: 'user-id',
      name: 'Maria',
      email: 'maria@email.com',
      password: 'hashed-placeholder',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      avatar: null,
      mustChangePassword: true,
      hasCompletedOnboarding: false,
      resetPasswordExpires: null,
      ...overrides,
    });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: AuthRepository,
          useValue: {
            findPurchaseAccountPendingFirstAccess: jest.fn(),
            updatePassword: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn() },
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(AuthService);
    authRepository = module.get(AuthRepository);
  });

  describe('firstAccess', () => {
    it('define a senha quando existe conta de compra pendente de primeiro acesso', async () => {
      const user = buildUser();
      authRepository.findPurchaseAccountPendingFirstAccess.mockResolvedValue(user);
      authRepository.updatePassword.mockResolvedValue(undefined);

      const result = await service.firstAccess({
        email: user.email,
        newPassword: 'novaSenhaForte123',
      });

      expect(result).toEqual({ success: true });
      expect(authRepository.findPurchaseAccountPendingFirstAccess).toHaveBeenCalledWith(user.email);
      expect(authRepository.updatePassword).toHaveBeenCalledWith(user.id, expect.any(String));

      const [, storedHash] = authRepository.updatePassword.mock.calls[0];
      await expect(bcrypt.compare('novaSenhaForte123', storedHash)).resolves.toBe(true);
    });

    it('lança NotFoundException quando não há compra pendente de primeiro acesso para o e-mail', async () => {
      authRepository.findPurchaseAccountPendingFirstAccess.mockResolvedValue(null);

      await expect(
        service.firstAccess({ email: 'desconhecido@email.com', newPassword: 'novaSenhaForte123' }),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(authRepository.updatePassword).not.toHaveBeenCalled();
    });
  });
});
