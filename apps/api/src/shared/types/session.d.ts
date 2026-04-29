import 'express-session';
import { UserRole } from '@clearpay/db';

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    userRole?: UserRole;
  }
}
