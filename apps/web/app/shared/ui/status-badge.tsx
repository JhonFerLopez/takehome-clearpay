import type { ReportStatus } from '@clearpay/db';

const config: Record<ReportStatus, { label: string; classes: string }> = {
  DRAFT: {
    label: 'Draft',
    classes: 'bg-slate-100 text-slate-700 ring-slate-300',
  },
  SUBMITTED: {
    label: 'Submitted',
    classes: 'bg-amber-100 text-amber-800 ring-amber-300',
  },
  APPROVED: {
    label: 'Approved',
    classes: 'bg-green-100 text-green-800 ring-green-300',
  },
  REJECTED: {
    label: 'Rejected',
    classes: 'bg-red-100 text-red-700 ring-red-300',
  },
  PAID: {
    label: 'Paid',
    classes: 'bg-blue-100 text-blue-800 ring-blue-300',
  },
};

export function StatusBadge({ status }: { status: ReportStatus }) {
  const { label, classes } = config[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
        ring-1 ring-inset ${classes}`}
    >
      {label}
    </span>
  );
}
