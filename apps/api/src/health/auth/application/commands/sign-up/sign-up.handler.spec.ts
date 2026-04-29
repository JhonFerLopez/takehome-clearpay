import { ConflictException } from '@nestjs/common';
import { UserRole } from '@clearpay/db';
import { SignUpHandler } from './sign-up.handler';
import { SignUpCommand } from './sign-up.command';
import { IUserRepository } from '../../../domain/interfaces/user.repository.interface';
import { UserEntity } from '../../../domain/entities/user.entity';

const makeUser = (): UserEntity =>
  new UserEntity('id-1', 'test@example.com', 'hashed', UserRole.EMPLOYEE, new Date(), new Date());

const makeRepo = (): jest.Mocked<IUserRepository> => ({
  findByEmail: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
});

describe('SignUpHandler', () => {
  let handler: SignUpHandler;
  let userRepo: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    userRepo = makeRepo();
    handler = new SignUpHandler(userRepo);
  });

  it('creates and returns a UserEntity when the email is not taken', async () => {
    const user = makeUser();
    userRepo.findByEmail.mockResolvedValue(null);
    userRepo.create.mockResolvedValue(user);

    const result = await handler.execute(
      new SignUpCommand('test@example.com', 'password1234', UserRole.EMPLOYEE),
    );

    expect(result).toBe(user);
    expect(userRepo.create).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password1234',
      role: UserRole.EMPLOYEE,
    });
  });

  it('throws ConflictException (409) when the email is already registered', async () => {
    userRepo.findByEmail.mockResolvedValue(makeUser());

    await expect(
      handler.execute(new SignUpCommand('test@example.com', 'password1234', UserRole.EMPLOYEE)),
    ).rejects.toThrow(ConflictException);

    expect(userRepo.create).not.toHaveBeenCalled();
  });

  it('never calls create when a duplicate is detected', async () => {
    userRepo.findByEmail.mockResolvedValue(makeUser());

    await handler.execute(new SignUpCommand('test@example.com', 'password1234', UserRole.EMPLOYEE))
      .catch(() => undefined);

    expect(userRepo.create).toHaveBeenCalledTimes(0);
  });
});
