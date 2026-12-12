import { Loader2 } from 'lucide-react';

export const Spinner = ({ className = 'size-4' }: { className?: string }) => (
  <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />
);

export const FullPageSpinner = () => (
  <div className="grid min-h-[60vh] place-items-center" role="status" aria-label="Loading">
    <Spinner className="size-8 text-violet-400" />
  </div>
);
