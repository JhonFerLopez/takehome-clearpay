import { UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@clearpay/db';
import * as bcrypt from 'bcryptjs';
import { SignInHandler } from './sign-in.handler';
import { SignInCommand } from './sign-in.command';
import { IUserRepository } from '../../../domain/interfaces/user.repository.interface';
import { UserEntity } from '../../../domain/entities/user.entity';

jest.mock('bcryptjs');

const makeUser = (): UserEntity =>
  new UserEntity('id-1', 'test@example.com', '$2b$10$hashed', UserRole.EMPLOYEE, new Date(), new Date());

const makeRepo = (): jest.Mocked<IUserRepository> => ({
  findByEmail: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
});

describe('SignInHandler', () => {
  let handler: SignInHandler;
  let userRepo: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    userRepo = makeRepo();
    handler = new SignInHandler(userRepo);
  });

  it('returns UserEntity when credentials are valid', async () => {
    const user = makeUser();
    userRepo.findByEmail.mockResolvedValue(user);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    const result = await handler.execute(new SignInCommand('test@example.com', 'password1234'));

    expect(result).toBe(user);
    expect(bcrypt.compare).toHaveBeenCalledWith('password1234', user.passwordHash);
  });

  it('throws UnauthorizedException (401) when the user does not exist', async () => {
    userRepo.findByEmail.mockResolvedValue(null);

    await expect(
      handler.execute(new SignInCommand('ghost@example.com', 'password1234')),
    ).rejects.toThrow(UnauthorizedException);

    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedException (401) when the password is wrong', async () => {
    userRepo.findByEmail.mockResolvedValue(makeUser());
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(
      handler.execute(new SignInCommand('test@example.com', 'wrongpassword')),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('uses a single generic error message for both missing user and wrong password', async () => {
    userRepo.findByEmail.mockResolvedValue(null);

    const error = await handler
      .execute(new SignInCommand('ghost@example.com', 'password1234'))
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect((error as UnauthorizedException).message).toBe('Invalid credentials');
  });
});
