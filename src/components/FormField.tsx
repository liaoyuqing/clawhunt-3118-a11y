import type { ReactNode } from 'react';

export type ControlAria = {
  id: string;
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
  'aria-required': true | undefined;
};

type FormFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  full?: boolean;
  children: (aria: ControlAria) => ReactNode;
};

export function FormField({ id, label, hint, error, required, full, children }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={full ? 'field field--full' : 'field'}>
      <label htmlFor={id}>
        {label}
        {required ? (
          <>
            <span className="req-mark" aria-hidden="true">*</span>
            <span className="sr-only">（必填）</span>
          </>
        ) : null}
      </label>
      {hint ? <p className="hint" id={hintId}>{hint}</p> : null}
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        'aria-required': required ? true : undefined,
      })}
      {error ? <p className="field-error" id={errorId}>{error}</p> : null}
    </div>
  );
}

type FormGroupProps = {
  id: string;
  legend: string;
  hint?: string;
  error?: string;
  required?: boolean;
  full?: boolean;
  children: ReactNode;
};

export function FormGroup({ id, legend, hint, error, required, full, children }: FormGroupProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <fieldset className={full ? 'field field--full' : 'field'} aria-describedby={describedBy}>
      <legend>
        {legend}
        {required ? (
          <>
            <span className="req-mark" aria-hidden="true">*</span>
            <span className="sr-only">（必填）</span>
          </>
        ) : null}
      </legend>
      {hint ? <p className="hint" id={hintId}>{hint}</p> : null}
      {children}
      {error ? <p className="field-error" id={errorId}>{error}</p> : null}
    </fieldset>
  );
}
