import { Link } from 'react-router';
import { StatusBadge } from '~/shared/ui/status-badge';
import { formatMoney } from '~/shared/lib/money';
import type { ReportSummary, User } from '~/shared/types';

interface ReportCardProps {
  report: ReportSummary;
  viewer: User;
}

export function ReportCard({ report, viewer }: ReportCardProps) {
  const updatedAt = new Date(report.updatedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <article
      className="flex items-center justify-between rounded-xl border border-slate-200
        bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          <Link
            to={`/reports/${report.id}`}
            className="truncate font-medium text-slate-900 hover:text-blue-600
              focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500
              focus-visible:rounded"
          >
            {report.title}
          </Link>
          <StatusBadge status={report.status} />
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {viewer.role === 'APPROVER' && (
            <span className="mr-2">Submitter: {report.submitterId.slice(0, 8)}…</span>
          )}
          Last updated {updatedAt}
        </p>
      </div>
      <div className="ml-6 shrink-0 text-right">
        <p className="font-semibold text-slate-900">{formatMoney(report.totalAmount)}</p>
      </div>
    </article>
  );
}
