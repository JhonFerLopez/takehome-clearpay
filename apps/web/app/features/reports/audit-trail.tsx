import type { AuditEventType } from '@clearpay/db';
import type { AuditEventResponse } from '~/shared/types';

const EVENT_LABELS: Record<AuditEventType, string> = {
  CREATED: 'Report created',
  UPDATED: 'Report updated',
  SUBMITTED: 'Submitted for review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PAID: 'Marked as paid',
};

const EVENT_COLORS: Record<AuditEventType, string> = {
  CREATED: 'bg-slate-400',
  UPDATED: 'bg-slate-400',
  SUBMITTED: 'bg-amber-400',
  APPROVED: 'bg-green-500',
  REJECTED: 'bg-red-500',
  PAID: 'bg-blue-500',
};

interface AuditTrailProps {
  events: AuditEventResponse[];
  currentUserId: string;
  submitterId: string;
}

export function AuditTrail({ events, currentUserId, submitterId }: AuditTrailProps) {
  if (events.length === 0) {
    return (
      <p className="text-sm text-slate-500 italic">No audit events recorded.</p>
    );
  }

  return (
    <ol aria-label="Audit trail" className="flex flex-col gap-0">
      {events.map((event, idx) => {
        const isLast = idx === events.length - 1;
        const actor =
          event.actorId === currentUserId
            ? 'You'
            : event.actorId === submitterId
              ? 'Report owner'
              : 'Reviewer';

        const date = new Date(event.createdAt).toLocaleString('en-US', {
          dateStyle: 'medium',
          timeStyle: 'short',
        });

        return (
          <li key={event.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`mt-1 h-3 w-3 rounded-full ring-2 ring-white ${EVENT_COLORS[event.eventType]}`}
                aria-hidden="true"
              />
              {!isLast && <div className="mt-1 h-full w-0.5 bg-slate-200" aria-hidden="true" />}
            </div>
            <div className={`pb-4 ${isLast ? '' : ''}`}>
              <p className="text-sm font-medium text-slate-900">
                {EVENT_LABELS[event.eventType]}
              </p>
              <p className="text-xs text-slate-500">
                {actor} · {date}
              </p>
              {event.payload && Object.keys(event.payload).length > 0 && (
                <details className="mt-1">
                  <summary className="cursor-pointer text-xs text-slate-400 hover:text-slate-600">
                    Details
                  </summary>
                  <pre className="mt-1 rounded bg-slate-50 px-2 py-1 text-xs text-slate-600 overflow-auto">
                    {JSON.stringify(event.payload, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
