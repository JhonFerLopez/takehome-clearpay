// Re-export the Prisma client + generated types so apps depend on `@clearpay/db`
// rather than `@prisma/client` directly. This gives you one place to add
// repository helpers, custom error types, or transaction wrappers.

export * from '@prisma/client';
export { PrismaClient } from '@prisma/client';
