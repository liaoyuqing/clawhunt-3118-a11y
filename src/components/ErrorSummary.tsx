import type { RefObject } from 'react';

export type FieldError = { id: string; label: string; message: string };

type ErrorSummaryProps = {
  errors: FieldError[];
  summaryRef: RefObject<HTMLDivElement | null>;
};

export function ErrorSummary({ errors, summaryRef }: ErrorSummaryProps) {
  if (errors.length === 0) {
    return null;
  }

  return (
    <div className="error-summary" role="alert" tabIndex={-1} ref={summaryRef}>
      <h2>请检查以下 {errors.length} 项内容</h2>
      <ul>
        {errors.map((error) => (
          <li key={error.id}>
            <a href={`#${error.id}`}>
              {error.label}：{error.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
