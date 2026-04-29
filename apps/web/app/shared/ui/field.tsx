import type { InputHTMLAttributes } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  error?: string;
}

export function Field({ label, name, error, className = '', ...inputProps }: FieldProps) {
  const errorId = error ? `${name}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={name} className="text-sm font-medium text-slate-700">
        {label}
        {inputProps.required && (
          <span aria-hidden="true" className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>
      <input
        {...inputProps}
        id={name}
        name={name}
        aria-describedby={errorId}
        aria-invalid={error ? true : undefined}
        className={`rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
          focus-visible:ring-offset-1 disabled:bg-slate-50 disabled:text-slate-500
          ${error ? 'border-red-400 bg-red-50' : 'border-slate-300 bg-white'}`}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
