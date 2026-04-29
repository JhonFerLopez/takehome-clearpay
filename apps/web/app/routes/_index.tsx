import { redirect } from 'react-router';
import type { Route } from './+types/_index';
import { getUser } from '~/shared/api.server';

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request);
  throw redirect(user ? '/reports' : '/sign-in');
}

export default function Index() {
  return null;
}
