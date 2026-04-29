import { Form, redirect, useNavigation } from 'react-router';
import type { Route } from './+types/new';
import { API_BASE, cookieOf, requireUser, apiError } from '~/shared/api.server';
import type { ReportSummary } from '~/shared/types';
import { Button } from '~/shared/ui/button';
import { Field } from '~/shared/ui/field';
import { LineItemFields } from '~/features/reports/line-item-fields';

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  if (user.role !== 'EMPLOYEE') throw redirect('/reports');
  return null;
}

interface LineItemPayload {
  category: string;
  description: string;
  amount: string;
  incurredOn: string;
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const title = String(form.get('title') ?? '').trim();
  const raw = String(form.get('lineItemsJson') ?? '[]');

  let parsed: LineItemPayload[];
  try {
    parsed = JSON.parse(raw) as LineItemPayload[];
  } catch {
    return { error: 'Invalid line items data. Please try again.' };
  }

  const lineItems = parsed.map((item) => ({
    category: item.category,
    description: item.description,
    amount: parseFloat(item.amount),
    incurredOn: item.incurredOn,
  }));

  const res = await fetch(`${API_BASE}/api/reports`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookieOf(request),
    },
    body: JSON.stringify({ title, lineItems }),
  });

  if (!res.ok) {
    const msg = await apiError(res);
    return { error: msg };
  }

  const report = (await res.json()) as ReportSummary;
  throw redirect(`/reports/${report.id}`);
}

export default function NewReport({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-slate-500 list-none p-0 m-0">
          <li>
            <a
              href="/reports"
              className="hover:text-slate-700 focus-visible:outline
                focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:rounded"
            >
              Reports
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-slate-900 font-medium" aria-current="page">
            New report
          </li>
        </ol>
      </nav>

      <h1 className="mb-8 text-2xl font-bold text-slate-900">New Expense Report</h1>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm
            text-red-700"
        >
          {actionData.error}
        </div>
      )}

      <Form method="post" className="flex flex-col gap-8">
        <Field
          label="Report title"
          name="title"
          required
          minLength={1}
          maxLength={120}
          placeholder="e.g. Q1 Sales Trip — NYC"
        />

        <LineItemFields />

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-6">
          <a
            href="/reports"
            className="inline-flex items-center rounded-lg border border-slate-300
              bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50
              focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500
              focus-visible:outline-offset-2"
          >
            Cancel
          </a>
          <Button type="submit" loading={isSubmitting}>
            {isSubmitting ? 'Creating…' : 'Create report'}
          </Button>
        </div>
      </Form>
    </main>
  );
}
