import type { ReactNode, RefObject } from 'react';

type SuccessPanelProps = {
  id: string;
  title: string;
  reference: string;
  panelRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
};

export function SuccessPanel({ id, title, reference, panelRef, children }: SuccessPanelProps) {
  return (
    <div id={id} className="success-panel" role="status" aria-live="polite" tabIndex={-1} ref={panelRef}>
      <h2>{title}</h2>
      <p>
        受理编号：<span className="reference">{reference}</span>
      </p>
      {children}
    </div>
  );
}
