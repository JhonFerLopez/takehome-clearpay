import { UserRole } from '@clearpay/db';

export interface UserResponseDto {
  id: string;
  email: string;
  role: UserRole;
}
