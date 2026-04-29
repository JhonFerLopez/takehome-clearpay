import { Form, Link, redirect, useNavigation } from 'react-router';
import type { Route } from './+types/sign-up';
import { API_BASE, cookieOf, getUser, apiError } from '~/shared/api.server';
import { Button } from '~/shared/ui/button';
import { Field } from '~/shared/ui/field';
import { SelectField } from '~/shared/ui/select-field';

const ROLE_OPTIONS = [
  { value: 'EMPLOYEE', label: 'Employee — submits expense reports' },
  { value: 'APPROVER', label: 'Approver — reviews and decides on reports' },
];

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request);
  if (user) throw redirect('/reports');
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const email = String(form.get('email') ?? '');
  const password = String(form.get('password') ?? '');
  const role = String(form.get('role') ?? '');

  const res = await fetch(`${API_BASE}/api/auth/sign-up`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookieOf(request),
    },
    body: JSON.stringify({ email, password, role }),
  });

  if (!res.ok) {
    const msg = await apiError(res);
    return { error: msg };
  }

  throw redirect('/sign-in');
}

export default function SignUp({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">
          Already have an account?{' '}
          <Link
            to="/sign-in"
            className="text-blue-600 hover:underline focus-visible:outline
              focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:rounded"
          >
            Sign in
          </Link>
        </p>

        {actionData?.error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm
              text-red-700"
          >
            {actionData.error}
          </div>
        )}

        <Form method="post" className="mt-6 flex flex-col gap-4" noValidate>
          <Field
            label="Email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
          />
          <Field
            label="Password"
            name="password"
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            placeholder="Min 10 characters"
          />
          <SelectField
            label="Role"
            name="role"
            required
            options={ROLE_OPTIONS}
          />
          <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </Button>
        </Form>
      </div>
    </main>
  );
}
