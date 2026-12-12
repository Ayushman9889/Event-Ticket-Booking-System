import { Drama, Hammer, Laugh, Music, PartyPopper, Presentation, Ticket, Trophy, type LucideIcon } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { Category } from '../types';

/**
 * Each category gets a muted, earthy hue. It is blended with the current
 * surface colour (color-mix), so the same tint works in light and dark mode.
 */
export const categoryStyles: Record<Category, { hue: string; icon: LucideIcon; label: string }> = {
  concert: { hue: '#9b7a4c', icon: Music, label: 'Concert' },
  conference: { hue: '#62705d', icon: Presentation, label: 'Conference' },
  sports: { hue: '#557a4c', icon: Trophy, label: 'Sports' },
  theatre: { hue: '#9c5f49', icon: Drama, label: 'Theatre' },
  comedy: { hue: '#b48a2c', icon: Laugh, label: 'Comedy' },
  festival: { hue: '#a7704f', icon: PartyPopper, label: 'Festival' },
  workshop: { hue: '#6f6655', icon: Hammer, label: 'Workshop' },
  other: { hue: '#7d7669', icon: Ticket, label: 'Other' },
};

export const categoryStyle = (category: string) => categoryStyles[category as Category] ?? categoryStyles.other;

/** CSS variables for a category tint; use with the `tint-*` classes below. */
export const tintVars = (category: string) => ({ '--tint': categoryStyle(category).hue }) as CSSProperties;

/** Tinted panel with the category icon. */
export function CategoryArt({ category, className = '', iconClass = 'size-24' }: { category: string; className?: string; iconClass?: string }) {
  const { icon: Icon } = categoryStyle(category);
  return (
    <div
      aria-hidden="true"
      style={tintVars(category)}
      className={`relative overflow-hidden bg-[color-mix(in_oklab,var(--tint)_16%,var(--surface))] ${className}`}
    >
      <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(color-mix(in_oklab,var(--tint)_45%,transparent)_1px,transparent_1px)] [background-size:14px_14px]" />
      <Icon
        className={`absolute -right-3 -bottom-4 rotate-[-10deg] text-[color-mix(in_oklab,var(--tint)_55%,var(--surface))] ${iconClass}`}
        strokeWidth={1.25}
      />
    </div>
  );
}

/** Small pill with the category name in its tint. */
export function CategoryPill({ category }: { category: string }) {
  const { label, icon: Icon } = categoryStyle(category);
  return (
    <span
      style={tintVars(category)}
      className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_oklab,var(--tint)_18%,var(--surface))] px-2.5 py-1 text-xs font-semibold text-[color-mix(in_oklab,var(--tint)_75%,var(--ink))]"
    >
      <Icon className="size-3.5" /> {label}
    </span>
  );
}
