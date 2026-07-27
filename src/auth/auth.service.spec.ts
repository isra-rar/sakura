import { ConflictException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let repository: jest.Mocked<AuthRepository>;
  let jwtService: jest.Mocked<JwtService>;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(() => {
    repository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      createUser: jest.fn(),
    } as unknown as jest.Mocked<AuthRepository>;

    jwtService = {
      signAsync: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    configService = {
      get: jest.fn(),
    } as unknown as jest.Mocked<ConfigService>;

    service = new AuthService(repository, jwtService, configService);
  });

  it('deve cadastrar usuário com hash de senha', async () => {
    repository.findByEmail.mockResolvedValue(null);
    repository.createUser.mockResolvedValue({
      id: 'user-id',
      name: 'Maria',
      email: 'maria@email.com',
      password: 'hash',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      avatar: null,
    });

    configService.get.mockReturnValue(undefined);
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashed-password' as never);

    const result = await service.register({
      name: 'Maria',
      email: 'maria@email.com',
      password: '12345678',
    });

    expect(repository.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        passwordHash: 'hashed-password',
      }),
    );
    expect(result.success).toBe(true);
    expect(result.data.email).toBe('maria@email.com');
  });

  it('deve impedir cadastro com email duplicado', async () => {
    repository.findByEmail.mockResolvedValue({
      id: 'user-id',
      name: 'Maria',
      email: 'maria@email.com',
      password: 'hash',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      avatar: null,
    });

    await expect(
      service.register({
        name: 'Maria',
        email: 'maria@email.com',
        password: '12345678',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('deve autenticar usuário ativo com credenciais válidas', async () => {
    repository.findByEmail.mockResolvedValue({
      id: 'user-id',
      name: 'Maria',
      email: 'maria@email.com',
      password: 'hash',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      avatar: null,
    });

    jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
    jwtService.signAsync.mockResolvedValue('jwt-token');
    configService.get.mockImplementation((key: string) => {
      if (key === 'JWT_EXPIRES_IN_SECONDS') {
        return '3600' as never;
      }
      return undefined as never;
    });

    const result = await service.login({
      email: 'maria@email.com',
      password: '12345678',
    });

    expect(result.success).toBe(true);
    expect(result.data.accessToken).toBe('jwt-token');
    expect(result.data.expiresIn).toBe(3600);
  });

  it('deve impedir login com senha inválida', async () => {
    repository.findByEmail.mockResolvedValue({
      id: 'user-id',
      name: 'Maria',
      email: 'maria@email.com',
      password: 'hash',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      avatar: null,
    });

    jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

    await expect(
      service.login({ email: 'maria@email.com', password: 'wrong-password' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve impedir login de usuário bloqueado', async () => {
    repository.findByEmail.mockResolvedValue({
      id: 'user-id',
      name: 'Maria',
      email: 'maria@email.com',
      password: 'hash',
      role: UserRole.USER,
      status: UserStatus.BLOCKED,
      avatar: null,
    });

    await expect(
      service.login({ email: 'maria@email.com', password: '12345678' }),
    ).rejects.toThrow(ForbiddenException);
  });
});
