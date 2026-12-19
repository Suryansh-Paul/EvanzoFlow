import { forwardRef, useId } from 'react';

// Label + control + hint/error wrapper. `children` receives aria props for the control.
export function Field({ label, error, hint, required, children, className = '' }) {
  const id = useId();
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  const control = typeof children === 'function' ? children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? 'true' : undefined }) : children;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-fg-2">
          {label}
          {required && <span className="text-fg-3"> *</span>}
        </label>
      )}
      {control}
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-xs text-red-300" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-fg-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef(function Input({ label, error, hint, required, className = '', fieldClassName = '', ...rest }, ref) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={fieldClassName}>
      {(aria) => <input ref={ref} required={required} className={`field-control ${className}`} {...aria} {...rest} />}
    </Field>
  );
});

export const Textarea = forwardRef(function Textarea({ label, error, hint, required, rows = 4, className = '', fieldClassName = '', ...rest }, ref) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={fieldClassName}>
      {(aria) => <textarea ref={ref} rows={rows} required={required} className={`field-control resize-y ${className}`} {...aria} {...rest} />}
    </Field>
  );
});

export const Select = forwardRef(function Select({ label, error, hint, required, children, className = '', fieldClassName = '', ...rest }, ref) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={fieldClassName}>
      {(aria) => (
        <select ref={ref} required={required} className={`field-control appearance-none bg-no-repeat pr-9 ${className}`}
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2371717A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")", backgroundPosition: 'right 12px center' }}
          {...aria} {...rest}>
          {children}
        </select>
      )}
    </Field>
  );
});

// Date + time picker (native, themed). Value format: "YYYY-MM-DDTHH:mm"
export const DateTimePicker = forwardRef(function DateTimePicker(props, ref) {
  return <Input ref={ref} type="datetime-local" {...props} />;
});
