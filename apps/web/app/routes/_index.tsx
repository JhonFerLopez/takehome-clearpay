// Example route showing the React Router v7 pattern you'll use throughout:
//   - `loader` runs on the server, returns typed data
//   - the default export renders that data
//   - `<Form method="post">` + `action` for mutations (see your SPEC)
//
// Delete this and build out the real routes per SPEC.md.

import type { Route } from './+types/_index';

export function loader(_args: Route.LoaderArgs) {
  return {
    apiUrl: process.env.API_URL ?? 'http://localhost:4000',
  };
}

export default function Index({ loaderData }: Route.ComponentProps) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">ClearPay</h1>
      <p className="mt-3 text-slate-600">
        Starter scaffold is up. Read <code>SPEC.md</code> and start building.
      </p>
      <p className="mt-6 text-sm text-slate-500">
        API target: <code>{loaderData.apiUrl}</code>
      </p>
    </main>
  );
}
