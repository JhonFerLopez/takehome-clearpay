import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConflictException, Inject } from '@nestjs/common';
import { SignUpCommand } from './sign-up.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/interfaces/user.repository.interface';
import { UserEntity } from '../../../domain/entities/user.entity';

@CommandHandler(SignUpCommand)
export class SignUpHandler implements ICommandHandler<SignUpCommand, UserEntity> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async execute(command: SignUpCommand): Promise<UserEntity> {
    const existing = await this.userRepo.findByEmail(command.email);
    if (existing) {
      throw new ConflictException('Email already in use');
    }
    return this.userRepo.create({
      email: command.email,
      password: command.password,
      role: command.role,
    });
  }
}
