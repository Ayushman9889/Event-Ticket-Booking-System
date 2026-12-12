import { X } from 'lucide-react';
import { useEffect, useId, type ReactNode } from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' };

/** Accessible modal dialog: Escape and backdrop click close it. */
export function Modal({ title, onClose, children, size = 'md' }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 animate-fade-in bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative max-h-[92vh] w-full ${widths[size]} animate-pop-in overflow-y-auto rounded-t-xl border border-line bg-surface p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] sm:rounded-xl`}
      >
        <div className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-red" aria-hidden="true" />
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-4xl">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="btn-ghost -m-1.5 size-9 p-0" aria-label="Close dialog">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
