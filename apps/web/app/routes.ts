import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('routes/_index.tsx'),
  route('sign-in', 'routes/sign-in.tsx'),
  route('sign-up', 'routes/sign-up.tsx'),
  route('sign-out', 'routes/sign-out.tsx'),
  route('reports', 'routes/reports/index.tsx'),
  route('reports/new', 'routes/reports/new.tsx'),
  route('reports/:id', 'routes/reports/$id.tsx'),
] satisfies RouteConfig;
