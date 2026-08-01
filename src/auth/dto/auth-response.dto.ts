import { ApiProperty } from '@nestjs/swagger';
import { UserRole, UserStatus } from '@prisma/client';

export class AuthUserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty({ enum: UserRole })
  role!: UserRole;

  @ApiProperty({ enum: UserStatus })
  status!: UserStatus;

  @ApiProperty({ nullable: true })
  avatar!: string | null;

  @ApiProperty()
  mustChangePassword!: boolean;

  @ApiProperty()
  hasCompletedOnboarding!: boolean;
}

export class RegisterDataDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  email!: string;
}

export class RegisterResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: RegisterDataDto })
  data!: RegisterDataDto;
}

export class LoginDataDto {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty({ example: 3600 })
  expiresIn!: number;

  @ApiProperty({ type: AuthUserResponseDto })
  user!: AuthUserResponseDto;
}

export class LoginResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: LoginDataDto })
  data!: LoginDataDto;
}

export class MeResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: AuthUserResponseDto })
  data!: AuthUserResponseDto;
}

export class ChangePasswordResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
}

export class CompleteOnboardingResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
}

export class ForgotPasswordResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: 'Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha.' })
  message!: string;
}

export class ResetPasswordResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
}

export class FirstAccessResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
}
