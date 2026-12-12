import { Drama, Hammer, Laugh, Music, PartyPopper, Presentation, Ticket, Trophy, type LucideIcon } from 'lucide-react';
import type { Category } from '../types';

export const categoryStyles: Record<Category, { gradient: string; icon: LucideIcon; label: string }> = {
  concert: { gradient: 'from-fuchsia-600 via-purple-600 to-indigo-700', icon: Music, label: 'Concert' },
  conference: { gradient: 'from-sky-600 via-blue-600 to-indigo-700', icon: Presentation, label: 'Conference' },
  sports: { gradient: 'from-emerald-500 via-teal-600 to-cyan-700', icon: Trophy, label: 'Sports' },
  theatre: { gradient: 'from-rose-600 via-red-600 to-orange-600', icon: Drama, label: 'Theatre' },
  comedy: { gradient: 'from-amber-400 via-orange-500 to-pink-600', icon: Laugh, label: 'Comedy' },
  festival: { gradient: 'from-pink-500 via-fuchsia-500 to-violet-600', icon: PartyPopper, label: 'Festival' },
  workshop: { gradient: 'from-lime-500 via-green-600 to-emerald-700', icon: Hammer, label: 'Workshop' },
  other: { gradient: 'from-slate-500 via-slate-600 to-slate-700', icon: Ticket, label: 'Other' },
};

export const categoryStyle = (category: string) => categoryStyles[category as Category] ?? categoryStyles.other;

/** Decorative gradient banner for an event category. */
export function CategoryArt({ category, className = '' }: { category: string; className?: string }) {
  const { gradient, icon: Icon } = categoryStyle(category);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${gradient} ${className}`} aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_55%)]" />
      <Icon className="absolute -right-4 -bottom-6 size-32 rotate-[-12deg] text-white/20" strokeWidth={1.5} />
    </div>
  );
}
