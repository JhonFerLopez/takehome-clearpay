import { Form, useNavigation } from 'react-router';
import type { Route } from './+types/$id';
import { API_BASE, cookieOf, requireUser, getReport, apiError } from '~/shared/api.server';
import { StatusBadge } from '~/shared/ui/status-badge';
import { AuditTrail } from '~/features/reports/audit-trail';
import { DecisionForm } from '~/features/reports/decision-form';
import { Button } from '~/shared/ui/button';
import { formatMoney, sumAmounts } from '~/shared/lib/money';

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireUser(request);
  const report = await getReport(params['id'] ?? '', request);
  return { user, report };
}

export async function action({ request, params }: Route.ActionArgs) {
  const id = params['id'] ?? '';
  const form = await request.formData();
  const intent = String(form.get('intent'));
  const cookie = cookieOf(request);

  if (intent === 'submit') {
    const res = await fetch(`${API_BASE}/api/reports/${id}/submit`, {
      method: 'POST',
      headers: { Cookie: cookie },
    });
    if (!res.ok) return { error: await apiError(res) };
    return null;
  }

  if (intent === 'decide') {
    const decision = String(form.get('decision'));
    const note = form.get('note')?.toString();

    const body: Record<string, string> = { decision };
    if (note) body['note'] = note;

    const res = await fetch(`${API_BASE}/api/reports/${id}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { error: await apiError(res) };
    return null;
  }

  if (intent === 'mark-paid') {
    const res = await fetch(`${API_BASE}/api/reports/${id}/mark-paid`, {
      method: 'POST',
      headers: { Cookie: cookie },
    });
    if (!res.ok) return { error: await apiError(res) };
    return null;
  }

  return { error: 'Unknown action' };
}

export default function ReportDetail({ loaderData, actionData }: Route.ComponentProps) {
  const { user, report } = loaderData;
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  const isOwner = report.submitterId === user.id;
  const isApprover = user.role === 'APPROVER';
  const isEmployee = user.role === 'EMPLOYEE';

  const canSubmit = isEmployee && isOwner && report.status === 'DRAFT';
  const canDecide = isApprover && !isOwner && report.status === 'SUBMITTED';
  const canMarkPaid = isApprover && report.status === 'APPROVED';

  const total = sumAmounts(report.lineItems.map((li) => li.amount));

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      {/* Breadcrumb */}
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
          <li className="truncate font-medium text-slate-900" aria-current="page">
            {report.title}
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{report.title}</h1>
            <StatusBadge status={report.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Created {formatDate(report.createdAt)}
            {report.submittedAt && (
              <> · Submitted {formatDate(report.submittedAt)}</>
            )}
            {report.decidedAt && (
              <> · Decided {formatDate(report.decidedAt)}</>
            )}
          </p>
        </div>
        <p className="text-2xl font-bold text-slate-900">{formatMoney(total)}</p>
      </div>

      {/* Action error */}
      {actionData?.error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm
            text-red-700"
        >
          {actionData.error}
        </div>
      )}

      {/* Decision note */}
      {report.decisionNote && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium text-amber-900">
            {report.status === 'REJECTED' ? 'Rejection note' : 'Approval note'}
          </p>
          <p className="mt-1 text-sm text-amber-800">{report.decisionNote}</p>
        </div>
      )}

      {/* Action buttons — only rendered in DOM for eligible users/states */}
      {canSubmit && (
        <div className="mb-8">
          <Form method="post">
            <input type="hidden" name="intent" value="submit" />
            <Button type="submit" loading={isSubmitting}>
              Submit for review
            </Button>
          </Form>
        </div>
      )}

      {canDecide && (
        <div className="mb-8">
          <DecisionForm />
        </div>
      )}

      {canMarkPaid && (
        <div className="mb-8">
          <Form method="post">
            <input type="hidden" name="intent" value="mark-paid" />
            <Button type="submit" variant="secondary" loading={isSubmitting}>
              Mark as paid
            </Button>
          </Form>
        </div>
      )}

      {/* Line items */}
      <section aria-labelledby="line-items-heading" className="mb-10">
        <h2
          id="line-items-heading"
          className="mb-3 text-base font-semibold text-slate-900"
        >
          Line Items
        </h2>

        {report.lineItems.length === 0 ? (
          <p className="text-sm italic text-slate-500">No line items.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left">
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">
                    Description
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">
                    Date
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-right font-medium text-slate-600"
                  >
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {report.lineItems.map((li, idx) => (
                  <tr
                    key={li.id}
                    className={`border-b border-slate-100 ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-3 text-slate-700">
                      {li.category.charAt(0) + li.category.slice(1).toLowerCase()}
                    </td>
                    <td className="px-4 py-3 text-slate-900">{li.description}</td>
                    <td className="px-4 py-3 text-slate-500">{li.incurredOn}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      {formatMoney(li.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50">
                  <td colSpan={3} className="px-4 py-3 font-semibold text-slate-700">
                    Total
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">
                    {formatMoney(total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      {/* Audit trail */}
      <section aria-labelledby="audit-heading">
        <h2 id="audit-heading" className="mb-4 text-base font-semibold text-slate-900">
          Audit Trail
        </h2>
        <AuditTrail
          events={report.auditEvents}
          currentUserId={user.id}
          submitterId={report.submitterId}
        />
      </section>
    </main>
  );
}
