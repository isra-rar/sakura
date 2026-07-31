import { UserRole, UserStatus } from '@prisma/client';

export class AuthUserEntity {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  avatar: string | null;
  mustChangePassword: boolean;
  hasCompletedOnboarding: boolean;
  resetPasswordExpires: Date | null;

  constructor(data: {
    id: string;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    status: UserStatus;
    avatar: string | null;
    mustChangePassword: boolean;
    hasCompletedOnboarding: boolean;
    resetPasswordExpires: Date | null;
  }) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role;
    this.status = data.status;
    this.avatar = data.avatar;
    this.mustChangePassword = data.mustChangePassword;
    this.hasCompletedOnboarding = data.hasCompletedOnboarding;
    this.resetPasswordExpires = data.resetPasswordExpires;
  }
}
