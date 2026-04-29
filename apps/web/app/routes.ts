import { type RouteConfig, index } from '@react-router/dev/routes';

export default [
  index('routes/_index.tsx'),
  // TODO(candidate): add /sign-in, /sign-up, /reports, /reports/new, /reports/:id
] satisfies RouteConfig;
