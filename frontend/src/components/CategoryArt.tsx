import { Drama, Hammer, Laugh, Music, PartyPopper, Presentation, Ticket, Trophy, type LucideIcon } from 'lucide-react';
import type { Category } from '../types';

export const categoryStyles: Record<Category, { icon: LucideIcon; label: string }> = {
  concert: { icon: Music, label: 'Concert' },
  conference: { icon: Presentation, label: 'Conference' },
  sports: { icon: Trophy, label: 'Sports' },
  theatre: { icon: Drama, label: 'Theatre' },
  comedy: { icon: Laugh, label: 'Comedy' },
  festival: { icon: PartyPopper, label: 'Festival' },
  workshop: { icon: Hammer, label: 'Workshop' },
  other: { icon: Ticket, label: 'Other' },
};

export const categoryStyle = (category: string) => categoryStyles[category as Category] ?? categoryStyles.other;

export type TicketTone = 'red' | 'black';

/**
 * Poster-style artwork for a ticket: the category name set huge in outlined
 * display type, with a large line-art icon on top (like the printed samples).
 */
export function CategoryArt({
  category,
  tone = 'black',
  className = '',
  iconClass = 'size-28',
}: {
  category: string;
  tone?: TicketTone;
  className?: string;
  iconClass?: string;
}) {
  const { icon: Icon, label } = categoryStyle(category);
  const word = tone === 'red' ? 'text-black/30' : 'text-red/25';
  const icon = tone === 'red' ? 'text-black/80' : 'text-red';
  return (
    <div aria-hidden="true" className={`overflow-hidden ${className.includes('absolute') ? '' : 'relative'} ${className}`}>
      <span className={`text-outline-thin absolute -bottom-4 -left-1 font-display text-[7.5rem] leading-none whitespace-nowrap ${word}`}>
        {label}
        {label}
      </span>
      <Icon className={`absolute top-1/2 right-4 -translate-y-1/2 rotate-[-8deg] ${icon} ${iconClass}`} strokeWidth={1} />
    </div>
  );
}

/** Small mono label with the category icon. */
export function CategoryPill({ category, tone = 'black' }: { category: string; tone?: TicketTone }) {
  const { label, icon: Icon } = categoryStyle(category);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase ${
        tone === 'red' ? 'bg-black/80 text-white' : 'bg-red text-white'
      }`}
    >
      <Icon className="size-3" /> {label}
    </span>
  );
}
