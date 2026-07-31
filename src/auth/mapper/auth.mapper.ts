import { User } from '@prisma/client';
import { AuthUserResponseDto, RegisterDataDto } from '../dto/auth-response.dto';
import { AuthUserEntity } from '../entities/auth-user.entity';

export class AuthMapper {
  static toEntity(user: User): AuthUserEntity {
    return new AuthUserEntity({
      id: user.id,
      name: user.name,
      email: user.email,
      password: user.password,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
      mustChangePassword: user.mustChangePassword,
      hasCompletedOnboarding: user.hasCompletedOnboarding,
      resetPasswordExpires: user.resetPasswordExpires,
    });
  }

  static toRegisterData(user: AuthUserEntity): RegisterDataDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }

  static toAuthUserResponse(user: AuthUserEntity): AuthUserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
      mustChangePassword: user.mustChangePassword,
      hasCompletedOnboarding: user.hasCompletedOnboarding,
    };
  }
}
