import type { ReactNode } from 'react';

/** Inline error message announced to screen readers. */
export const ErrorAlert = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <p role="alert" className={`rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger ${className}`}>
    {children}
  </p>
);
