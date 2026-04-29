import { NotFoundException } from '@nestjs/common';
import { UserRole } from '@clearpay/db';
import { GetMeHandler } from './get-me.handler';
import { GetMeQuery } from './get-me.query';
import { IUserRepository } from '../../../domain/interfaces/user.repository.interface';
import { UserEntity } from '../../../domain/entities/user.entity';

const makeUser = (role: UserRole = UserRole.EMPLOYEE): UserEntity =>
  new UserEntity('id-1', 'test@example.com', 'hashed', role, new Date(), new Date());

const makeRepo = (): jest.Mocked<IUserRepository> => ({
  findByEmail: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
});

describe('GetMeHandler', () => {
  let handler: GetMeHandler;
  let userRepo: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    userRepo = makeRepo();
    handler = new GetMeHandler(userRepo);
  });

  it('returns UserEntity for a valid userId', async () => {
    const user = makeUser();
    userRepo.findById.mockResolvedValue(user);

    const result = await handler.execute(new GetMeQuery('id-1'));

    expect(result).toBe(user);
    expect(userRepo.findById).toHaveBeenCalledWith('id-1');
  });

  it('returns the correct role in the entity', async () => {
    userRepo.findById.mockResolvedValue(makeUser(UserRole.APPROVER));

    const result = await handler.execute(new GetMeQuery('id-1'));

    expect(result.role).toBe(UserRole.APPROVER);
  });

  it('throws NotFoundException (404) when the user does not exist', async () => {
    userRepo.findById.mockResolvedValue(null);

    await expect(handler.execute(new GetMeQuery('nonexistent-id'))).rejects.toThrow(
      NotFoundException,
    );
  });
});
