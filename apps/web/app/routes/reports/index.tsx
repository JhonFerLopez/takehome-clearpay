import { Link } from 'react-router';
import type { Route } from './+types/index';
import { requireUser, listReports } from '~/shared/api.server';
import { ReportCard } from '~/features/reports/report-card';

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  const reports = await listReports(request);
  return { user, reports };
}

export default function Reports({ loaderData }: Route.ComponentProps) {
  const { user, reports } = loaderData;

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Expense Reports</h1>
        {user.role === 'EMPLOYEE' && (
          <Link
            to="/reports/new"
            className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm
              font-medium text-white hover:bg-blue-700 focus-visible:outline
              focus-visible:outline-2 focus-visible:outline-blue-500
              focus-visible:outline-offset-2"
          >
            New report
          </Link>
        )}
      </div>

      {reports.length === 0 ? (
        <div
          className="rounded-xl border border-dashed border-slate-300 bg-white p-12
            text-center"
        >
          <p className="text-sm text-slate-500">
            {user.role === 'EMPLOYEE'
              ? 'No reports yet. Create your first one!'
              : 'No reports to review right now.'}
          </p>
          {user.role === 'EMPLOYEE' && (
            <Link
              to="/reports/new"
              className="mt-4 inline-block text-sm font-medium text-blue-600
                hover:underline focus-visible:outline focus-visible:outline-2
                focus-visible:outline-blue-500 focus-visible:rounded"
            >
              Create a report
            </Link>
          )}
        </div>
      ) : (
        <ul aria-label="Expense reports" className="flex flex-col gap-3">
          {reports.map((report) => (
            <li key={report.id}>
              <ReportCard report={report} viewer={user} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
