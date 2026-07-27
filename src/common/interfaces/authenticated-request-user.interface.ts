import { UserRole } from '../enums/user-role.enum';

export interface AuthenticatedRequestUser {
  userId: string;
  email: string;
  role: UserRole;
}
