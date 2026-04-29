import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { UserRole } from '@clearpay/db';
import { PrismaService } from '@prisma/prisma.service';
import { IUserRepository } from '../domain/interfaces/user.repository.interface';
import { UserEntity } from '../domain/entities/user.entity';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findUnique({ where: { email } });
    return row ? this.toEntity(row) : null;
  }

  async findById(id: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? this.toEntity(row) : null;
  }

  async create(data: { email: string; password: string; role: UserRole }): Promise<UserEntity> {
    const hashed = await bcrypt.hash(data.password, 10);
    const row = await this.prisma.user.create({
      data: { email: data.email, password: hashed, role: data.role },
    });
    return this.toEntity(row);
  }

  private toEntity(row: {
    id: string;
    email: string;
    password: string;
    role: UserRole;
    createdAt: Date;
    updatedAt: Date;
  }): UserEntity {
    return new UserEntity(row.id, row.email, row.password, row.role, row.createdAt, row.updatedAt);
  }
}
