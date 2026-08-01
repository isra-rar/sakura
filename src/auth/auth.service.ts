import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { JwtPayload } from '../common/interfaces/jwt-payload.interface';
import {
  DEFAULT_BCRYPT_SALT_ROUNDS,
  DEFAULT_JWT_EXPIRES_IN_SECONDS,
} from './constants/auth.constants';
import {
  AuthUserResponseDto,
  ChangePasswordResponseDto,
  CompleteOnboardingResponseDto,
  FirstAccessResponseDto,
  ForgotPasswordResponseDto,
  LoginResponseDto,
  MeResponseDto,
  RegisterResponseDto,
  ResetPasswordResponseDto,
} from './dto/auth-response.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { FirstAccessDto } from './dto/first-access.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateAvatarDto } from './dto/update-avatar.dto';
import { AuthMapper } from './mapper/auth.mapper';
import { AuthRepository } from './auth.repository';

const RESET_TOKEN_TTL_MINUTES = 30;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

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

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
  ): Promise<ChangePasswordResponseDto> {
    const user = await this.authRepository.findById(userId);

    if (!user) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    const passwordMatches = await bcrypt.compare(dto.currentPassword, user.password);

    if (!passwordMatches) {
      throw new UnauthorizedException('Senha atual inválida.');
    }

    const saltRounds = this.getBcryptSaltRounds();
    const newPasswordHash = await bcrypt.hash(dto.newPassword, saltRounds);
    await this.authRepository.updatePassword(user.id, newPasswordHash);

    return { success: true };
  }

  async completeOnboarding(userId: string): Promise<CompleteOnboardingResponseDto> {
    const user = await this.authRepository.findById(userId);

    if (!user) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    await this.authRepository.completeOnboarding(user.id);

    return { success: true };
  }

  async updateAvatar(userId: string, dto: UpdateAvatarDto): Promise<MeResponseDto> {
    const user = await this.authRepository.findById(userId);

    if (!user) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    const updatedUser = await this.authRepository.updateAvatar(user.id, dto.avatar);

    return {
      success: true,
      data: AuthMapper.toAuthUserResponse(updatedUser),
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

  async firstAccess(dto: FirstAccessDto): Promise<FirstAccessResponseDto> {
    const user = await this.authRepository.findPurchaseAccountPendingFirstAccess(dto.email);

    if (!user) {
      throw new NotFoundException(
        'Nenhuma compra pendente de primeiro acesso foi encontrada para este e-mail.',
      );
    }

    const saltRounds = this.getBcryptSaltRounds();
    const newPasswordHash = await bcrypt.hash(dto.newPassword, saltRounds);
    await this.authRepository.updatePassword(user.id, newPasswordHash);

    return { success: true };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<ForgotPasswordResponseDto> {
    const genericMessage =
      'Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha.';

    const user = await this.authRepository.findByEmail(dto.email);

    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000);

      await this.authRepository.setResetPasswordToken(user.id, tokenHash, expiresAt);

      // TODO: enviar rawToken por e-mail via serviço externo (ainda não configurado).
      this.logger.log(`Token de redefinição de senha para ${user.email}: ${rawToken}`);
    }

    return { success: true, message: genericMessage };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<ResetPasswordResponseDto> {
    const tokenHash = crypto.createHash('sha256').update(dto.token).digest('hex');
    const user = await this.authRepository.findByResetPasswordTokenHash(tokenHash);

    if (!user || !user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
      throw new BadRequestException('Token inválido ou expirado.');
    }

    const saltRounds = this.getBcryptSaltRounds();
    const newPasswordHash = await bcrypt.hash(dto.newPassword, saltRounds);
    await this.authRepository.updatePasswordAndClearResetToken(user.id, newPasswordHash);

    return { success: true };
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
