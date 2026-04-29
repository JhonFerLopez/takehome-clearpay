import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AuthController } from './infrastructure/http/auth.controller';
import { SignUpHandler } from './application/commands/sign-up/sign-up.handler';
import { SignInHandler } from './application/commands/sign-in/sign-in.handler';
import { GetMeHandler } from './application/queries/get-me/get-me.handler';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository';
import { USER_REPOSITORY } from './domain/interfaces/user.repository.interface';

@Module({
  imports: [CqrsModule],
  controllers: [AuthController],
  providers: [
    SignUpHandler,
    SignInHandler,
    GetMeHandler,
    { provide: USER_REPOSITORY, useClass: PrismaUserRepository },
  ],
})
export class AuthModule {}
