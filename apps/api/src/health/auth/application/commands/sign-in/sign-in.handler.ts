import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { SignInCommand } from './sign-in.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/interfaces/user.repository.interface';
import { UserEntity } from '../../../domain/entities/user.entity';

@CommandHandler(SignInCommand)
export class SignInHandler implements ICommandHandler<SignInCommand, UserEntity> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async execute(command: SignInCommand): Promise<UserEntity> {
    const user = await this.userRepo.findByEmail(command.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await bcrypt.compare(command.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }
}
