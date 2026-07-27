import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from '../common/interfaces/jwt-payload.interface';
import {
  DEFAULT_BCRYPT_SALT_ROUNDS,
  DEFAULT_JWT_EXPIRES_IN_SECONDS,
} from './constants/auth.constants';
import {
  AuthUserResponseDto,
  LoginResponseDto,
  MeResponseDto,
  RegisterResponseDto,
} from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthMapper } from './mapper/auth.mapper';
import { AuthRepository } from './auth.repository';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<RegisterResponseDto> {
    const existingUser = await this.authRepository.findByEmail(dto.email);

    if (existingUser) {
      throw new ConflictException('Email já cadastrado.');
    }

    const saltRounds = this.getBcryptSaltRounds();
    const passwordHash = await bcrypt.hash(dto.password, saltRounds);

    const createdUser = await this.authRepository.createUser({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });

    return {
      success: true,
      data: AuthMapper.toRegisterData(createdUser),
    };
  }

  async login(dto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.authRepository.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    if (user.status === UserStatus.BLOCKED) {
      throw new ForbiddenException('Usuário bloqueado.');
    }

    if (user.status === UserStatus.INACTIVE) {
      throw new ForbiddenException('Usuário inativo.');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);

    if (!passwordMatches) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const expiresIn = this.getJwtExpiresInSeconds();
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: `${expiresIn}s`,
    });

    return {
      success: true,
      data: {
        accessToken,
        expiresIn,
        user: AuthMapper.toAuthUserResponse(user),
      },
    };
  }

  async me(userId: string): Promise<MeResponseDto> {
    const user = await this.authRepository.findById(userId);

    if (!user) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    return {
      success: true,
      data: AuthMapper.toAuthUserResponse(user),
    };
  }

  async validateUserById(userId: string): Promise<AuthUserResponseDto | null> {
    const user = await this.authRepository.findById(userId);

    if (!user || user.status !== UserStatus.ACTIVE) {
      return null;
    }

    return AuthMapper.toAuthUserResponse(user);
  }

  private getBcryptSaltRounds(): number {
    const configuredSaltRoundsRaw = this.configService.get<string>('BCRYPT_SALT_ROUNDS');
    const configuredSaltRounds = Number(configuredSaltRoundsRaw);

    if (!configuredSaltRoundsRaw || Number.isNaN(configuredSaltRounds)) {
      return DEFAULT_BCRYPT_SALT_ROUNDS;
    }

    return configuredSaltRounds;
  }

  private getJwtExpiresInSeconds(): number {
    const configuredExpiresInRaw = this.configService.get<string>('JWT_EXPIRES_IN_SECONDS');
    const configuredExpiresIn = Number(configuredExpiresInRaw);

    if (!configuredExpiresInRaw || Number.isNaN(configuredExpiresIn)) {
      return DEFAULT_JWT_EXPIRES_IN_SECONDS;
    }

    return configuredExpiresIn;
  }
}
