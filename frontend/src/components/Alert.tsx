import type { ReactNode } from 'react';

/** Inline error message announced to screen readers. */
export const ErrorAlert = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <p role="alert" className={`rounded-md border-l-4 border-red bg-red/10 px-3.5 py-2.5 text-sm text-ink ${className}`}>
    {children}
  </p>
);
