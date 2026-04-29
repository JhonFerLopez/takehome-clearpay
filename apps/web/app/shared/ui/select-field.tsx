import type { SelectHTMLAttributes } from 'react';

interface Option {
  value: string;
  label: string;
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  options: Option[];
  error?: string;
}

export function SelectField({
  label,
  name,
  options,
  error,
  className = '',
  ...selectProps
}: SelectFieldProps) {
  const errorId = error ? `${name}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={name} className="text-sm font-medium text-slate-700">
        {label}
        {selectProps.required && (
          <span aria-hidden="true" className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>
      <select
        {...selectProps}
        id={name}
        name={name}
        aria-describedby={errorId}
        aria-invalid={error ? true : undefined}
        className={`rounded-lg border px-3 py-2 text-sm text-slate-900
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
          focus-visible:ring-offset-1 disabled:bg-slate-50
          ${error ? 'border-red-400 bg-red-50' : 'border-slate-300 bg-white'}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
