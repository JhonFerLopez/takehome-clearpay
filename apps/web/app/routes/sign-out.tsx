import { redirect } from 'react-router';
import type { Route } from './+types/sign-out';
import { API_BASE, cookieOf } from '~/shared/api.server';

export async function action({ request }: Route.ActionArgs) {
  const res = await fetch(`${API_BASE}/api/auth/sign-out`, {
    method: 'POST',
    headers: { Cookie: cookieOf(request) },
  });

  const headers = new Headers();
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) headers.set('Set-Cookie', setCookie);

  throw redirect('/sign-in', { headers });
}

export default function SignOut() {
  return null;
}
