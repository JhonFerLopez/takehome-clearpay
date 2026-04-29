import {
  Form,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from 'react-router';
import type { Route } from './+types/root';
import { getUser } from './shared/api.server';
import { Button } from './shared/ui/button';
import type { User } from './shared/types';
import './tailwind.css';

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request);
  return { user };
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

function NavBar({ user }: { user: User }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <Link
          to="/reports"
          className="text-lg font-bold text-slate-900 focus-visible:outline
            focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:rounded"
        >
          ClearPay
        </Link>
        <nav aria-label="Main navigation">
          <ul className="flex items-center gap-4 list-none m-0 p-0">
            <li>
              <Link
                to="/reports"
                className="text-sm text-slate-600 hover:text-slate-900
                  focus-visible:outline focus-visible:outline-2
                  focus-visible:outline-blue-500 focus-visible:rounded"
              >
                Reports
              </Link>
            </li>
            <li>
              <span className="text-sm text-slate-400" aria-label={`Signed in as ${user.email}`}>
                {user.email}
              </span>
            </li>
            <li>
              <Form method="post" action="/sign-out">
                <Button type="submit" variant="ghost" className="text-sm px-2 py-1">
                  Sign out
                </Button>
              </Form>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  return (
    <>
      {loaderData.user && <NavBar user={loaderData.user} />}
      <Outlet />
    </>
  );
}
