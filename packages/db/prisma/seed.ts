// ClearPay seed script.
//
// Creates one EMPLOYEE and one APPROVER for local development. Extend this as
// you add more entities — e.g., a couple of draft reports so the UI has
// something to render on first load.

import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const password = await bcrypt.hash('password123', 10);

  await prisma.user.upsert({
    where: { email: 'employee@clearpay.test' },
    update: {},
    create: {
      email: 'employee@clearpay.test',
      password,
      role: UserRole.EMPLOYEE,
    },
  });

  await prisma.user.upsert({
    where: { email: 'approver@clearpay.test' },
    update: {},
    create: {
      email: 'approver@clearpay.test',
      password,
      role: UserRole.APPROVER,
    },
  });

  console.warn('Seed complete: employee@clearpay.test, approver@clearpay.test');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
