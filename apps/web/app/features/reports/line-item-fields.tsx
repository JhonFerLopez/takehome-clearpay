import { useRef, useState } from 'react';
import Decimal from 'decimal.js';
import { formatMoney } from '~/shared/lib/money';

const CATEGORIES = [
  { value: 'TRAVEL', label: 'Travel' },
  { value: 'MEALS', label: 'Meals' },
  { value: 'LODGING', label: 'Lodging' },
  { value: 'SUPPLIES', label: 'Supplies' },
  { value: 'OTHER', label: 'Other' },
] as const;

interface Draft {
  _key: number;
  category: string;
  description: string;
  amount: string;
  incurredOn: string;
}

function emptyDraft(key: number): Draft {
  return { _key: key, category: 'TRAVEL', description: '', amount: '', incurredOn: '' };
}

export function LineItemFields() {
  const counter = useRef<number>(1);
  const [items, setItems] = useState<Draft[]>([emptyDraft(0)]);

  const add = () => {
    const key = counter.current;
    counter.current = key + 1;
    setItems((prev) => [...prev, emptyDraft(key)]);
  };

  const remove = (key: number) => {
    setItems((prev) => prev.filter((i) => i._key !== key));
  };

  const update = (key: number, field: keyof Omit<Draft, '_key'>, value: string) => {
    setItems((prev) => prev.map((i) => (i._key === key ? { ...i, [field]: value } : i)));
  };

  const total = items.reduce((acc, item) => {
    try {
      const n = new Decimal(item.amount || '0');
      return n.isPositive() ? acc.plus(n) : acc;
    } catch {
      return acc;
    }
  }, new Decimal(0));

  const lineItemsJson = JSON.stringify(
    items.map(({ _key: _k, ...rest }) => rest),
  );

  return (
    <section aria-labelledby="line-items-heading">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="line-items-heading" className="text-base font-semibold text-slate-900">
          Line Items
        </h2>
        <button
          type="button"
          onClick={add}
          className="text-sm font-medium text-blue-600 hover:text-blue-700
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500
            focus-visible:rounded"
        >
          + Add item
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {items.map((item, idx) => (
          <fieldset
            key={item._key}
            className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3"
          >
            <legend className="sr-only">Line item {idx + 1}</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`cat-${item._key}`}
                  className="text-sm font-medium text-slate-700"
                >
                  Category <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <select
                  id={`cat-${item._key}`}
                  required
                  value={item.category}
                  onChange={(e) => { update(item._key, 'category', e.target.value); }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                    focus-visible:ring-offset-1"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                <label
                  htmlFor={`desc-${item._key}`}
                  className="text-sm font-medium text-slate-700"
                >
                  Description <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <input
                  id={`desc-${item._key}`}
                  type="text"
                  required
                  minLength={1}
                  maxLength={200}
                  value={item.description}
                  onChange={(e) => { update(item._key, 'description', e.target.value); }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                    focus-visible:ring-offset-1"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`amt-${item._key}`}
                  className="text-sm font-medium text-slate-700"
                >
                  Amount ($) <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <input
                  id={`amt-${item._key}`}
                  type="number"
                  required
                  min="0.01"
                  max="100000"
                  step="0.01"
                  value={item.amount}
                  onChange={(e) => { update(item._key, 'amount', e.target.value); }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                    focus-visible:ring-offset-1"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`date-${item._key}`}
                  className="text-sm font-medium text-slate-700"
                >
                  Date <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <input
                  id={`date-${item._key}`}
                  type="date"
                  required
                  value={item.incurredOn}
                  onChange={(e) => { update(item._key, 'incurredOn', e.target.value); }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                    focus-visible:ring-offset-1"
                />
              </div>
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => { remove(item._key); }}
                aria-label={`Remove line item ${idx + 1}`}
                className="mt-2 text-xs text-red-600 hover:text-red-700
                  focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500
                  focus-visible:rounded"
              >
                Remove
              </button>
            )}
          </fieldset>
        ))}
      </div>

      <div
        className="mt-4 flex justify-end rounded-lg border border-slate-200 bg-white
          px-4 py-3"
        aria-live="polite"
        aria-label={`Running total: ${formatMoney(total)}`}
      >
        <p className="text-sm text-slate-500">
          Total:{' '}
          <span className="ml-2 text-base font-semibold text-slate-900">
            {formatMoney(total)}
          </span>
        </p>
      </div>

      <input type="hidden" name="lineItemsJson" value={lineItemsJson} />
    </section>
  );
}
