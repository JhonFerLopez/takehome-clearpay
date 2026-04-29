import { UserRole } from '@clearpay/db';

export class SignUpCommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly role: UserRole,
  ) {}
}
