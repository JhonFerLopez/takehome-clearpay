import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Request } from 'express';
import { SignUpDto } from '../../application/dtos/sign-up.dto';
import { SignInDto } from '../../application/dtos/sign-in.dto';
import { SignUpCommand } from '../../application/commands/sign-up/sign-up.command';
import { SignInCommand } from '../../application/commands/sign-in/sign-in.command';
import { GetMeQuery } from '../../application/queries/get-me/get-me.query';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UserEntity } from '../../domain/entities/user.entity';
import { UserResponseDto } from '../../application/dtos/user-response.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('sign-up')
  @HttpCode(HttpStatus.CREATED)
  async signUp(@Body() dto: SignUpDto): Promise<UserResponseDto> {
    const user = await this.commandBus.execute<SignUpCommand, UserEntity>(
      new SignUpCommand(dto.email, dto.password, dto.role),
    );
    return { id: user.id, email: user.email, role: user.role };
  }

  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  async signIn(@Body() dto: SignInDto, @Req() req: Request): Promise<UserResponseDto> {
    const user = await this.commandBus.execute<SignInCommand, UserEntity>(
      new SignInCommand(dto.email, dto.password),
    );
    req.session.userId = user.id;
    req.session.userRole = user.role;
    return { id: user.id, email: user.email, role: user.role };
  }

  @Post('sign-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  async signOut(@Req() req: Request): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => (err ? reject(err) : resolve()));
    });
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@Req() req: Request): Promise<UserResponseDto> {
    const user = await this.queryBus.execute<GetMeQuery, UserEntity>(
      new GetMeQuery(req.session.userId!),
    );
    return { id: user.id, email: user.email, role: user.role };
  }
}
