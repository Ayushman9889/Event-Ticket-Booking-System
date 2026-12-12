import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { hasActiveFilters } from '../lib/filters';
import { CATEGORIES, type EventSearch, type EventSort } from '../types';
import { categoryStyles } from './CategoryArt';

interface EventFiltersProps {
  value: EventSearch;
  onChange: (value: EventSearch) => void;
}

const SORTS: { value: EventSort; label: string }[] = [
  { value: 'date', label: 'Soonest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name (A–Z)' },
];

/** Search box (press "/" to focus), sort, category chips and a panel for date/price filters. */
export function EventFilters({ value, onChange }: EventFiltersProps) {
  const [showMore, setShowMore] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<EventSearch>) => onChange({ ...value, ...patch });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea, select');
      if (e.key === '/' && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
          <input
            ref={searchRef}
            type="search"
            aria-label="Search events"
            placeholder="Search events, venues or codes"
            className="input h-12 pr-12 pl-11"
            value={value.q ?? ''}
            onChange={(e) => set({ q: e.target.value })}
          />
          <kbd className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-line-strong px-1.5 font-mono text-[11px] text-muted sm:block">
            /
          </kbd>
        </div>
        <div className="flex gap-2">
          <select
            aria-label="Sort by"
            className="input h-12 w-auto flex-1 pr-9 lg:flex-none"
            value={value.sort || 'date'}
            onChange={(e) => set({ sort: e.target.value === 'date' ? '' : (e.target.value as EventSort) })}
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={`btn-secondary h-12 ${showMore ? 'bg-white/20' : ''}`}
            aria-expanded={showMore}
            onClick={() => setShowMore((s) => !s)}
          >
            <SlidersHorizontal className="size-4" /> Filters
          </button>
          {hasActiveFilters(value) && (
            <button type="button" className="btn-ghost h-12" onClick={() => onChange({})}>
              <RotateCcw className="size-4" /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Category">
        {[undefined, ...CATEGORIES].map((cat) => {
          const active = (value.category || undefined) === cat;
          const Icon = cat ? categoryStyles[cat].icon : null;
          return (
            <button
              key={cat ?? 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => set({ category: cat ?? '' })}
              className={`flex shrink-0 items-center gap-1.5 rounded-sm border px-3 py-1.5 font-mono text-[11px] font-bold tracking-[0.12em] uppercase transition ${
                active ? 'border-red bg-red text-white' : 'border-line-strong text-ink-soft hover:border-ink/50 hover:text-ink'
              }`}
            >
              {Icon && <Icon className="size-3.5" />}
              {cat ? categoryStyles[cat].label : 'All'}
            </button>
          );
        })}
      </div>

      {showMore && (
        <div className="card grid animate-fade-in gap-4 border-l-4 border-l-red p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label" htmlFor="from">From date</label>
            <input id="from" type="date" className="input" value={value.from ?? ''} onChange={(e) => set({ from: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="to">To date</label>
            <input id="to" type="date" className="input" value={value.to ?? ''} onChange={(e) => set({ to: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="minPrice">Min price (₹)</label>
            <input id="minPrice" type="number" min={0} className="input" placeholder="0" value={value.minPrice ?? ''} onChange={(e) => set({ minPrice: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="maxPrice">Max price (₹)</label>
            <input id="maxPrice" type="number" min={0} className="input" placeholder="Any" value={value.maxPrice ?? ''} onChange={(e) => set({ maxPrice: e.target.value })} />
          </div>
        </div>
      )}
    </div>
  );
}
