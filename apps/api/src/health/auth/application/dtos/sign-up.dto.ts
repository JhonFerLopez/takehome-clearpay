import { IsEmail, IsEnum, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { UserRole } from '@clearpay/db';

export class SignUpDto {
  @IsEmail()
  @Transform(({ value }: { value: string }) => value.toLowerCase())
  email!: string;

  @MinLength(10, { message: 'password must be at least 10 characters' })
  password!: string;

  @IsEnum(UserRole, { message: 'role must be EMPLOYEE or APPROVER' })
  role!: UserRole;
}
