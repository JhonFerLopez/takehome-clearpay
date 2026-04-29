import { useState } from 'react';
import { Form, useNavigation } from 'react-router';
import { Button } from '~/shared/ui/button';

export function DecisionForm() {
  const [mode, setMode] = useState<'idle' | 'reject'>('idle');
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  if (mode === 'reject') {
    return (
      <Form method="post" className="flex flex-col gap-3">
        <input type="hidden" name="intent" value="decide" />
        <input type="hidden" name="decision" value="REJECT" />

        <div className="flex flex-col gap-1">
          <label htmlFor="note" className="text-sm font-medium text-slate-700">
            Rejection note <span aria-hidden="true" className="text-red-500">*</span>
          </label>
          <textarea
            id="note"
            name="note"
            required
            minLength={1}
            rows={3}
            placeholder="Explain why this report is being rejected…"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm
              placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2
              focus-visible:ring-blue-500 focus-visible:ring-offset-1"
          />
        </div>

        <div className="flex gap-3">
          <Button type="submit" variant="danger" loading={isSubmitting}>
            Confirm rejection
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => { setMode('idle'); }}
          >
            Cancel
          </Button>
        </div>
      </Form>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Form method="post">
        <input type="hidden" name="intent" value="decide" />
        <input type="hidden" name="decision" value="APPROVE" />
        <Button type="submit" variant="primary" loading={isSubmitting}>
          Approve
        </Button>
      </Form>

      <Button
        type="button"
        variant="danger"
        onClick={() => { setMode('reject'); }}
      >
        Reject
      </Button>
    </div>
  );
}
