// ClearPay seed script.
//
// Creates one EMPLOYEE and one APPROVER for local development. Extend this as
// you add more entities — e.g., a couple of draft reports so the UI has
// something to render on first load.

import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  // TODO(candidate): replace this with a real password hash via the same
  // hashing function your auth service uses (bcrypt / argon2). Plaintext
  // passwords here would be an auto-fail.
  const placeholderHash = 'REPLACE_ME_WITH_A_REAL_HASH';

  await prisma.user.upsert({
    where: { email: 'employee@clearpay.test' },
    update: {},
    create: {
      email: 'employee@clearpay.test',
      passwordHash: placeholderHash,
      role: UserRole.EMPLOYEE,
    },
  });

  await prisma.user.upsert({
    where: { email: 'approver@clearpay.test' },
    update: {},
    create: {
      email: 'approver@clearpay.test',
      passwordHash: placeholderHash,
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
