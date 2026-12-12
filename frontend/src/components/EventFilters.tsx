import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { hasActiveFilters } from '../lib/filters';
import { CATEGORIES, type EventSearch } from '../types';
import { categoryStyles } from './CategoryArt';

interface EventFiltersProps {
  value: EventSearch;
  onChange: (value: EventSearch) => void;
}

/** Search box, category chips and an expandable panel for date/price filters. */
export function EventFilters({ value, onChange }: EventFiltersProps) {
  const [showMore, setShowMore] = useState(false);
  const set = (patch: Partial<EventSearch>) => onChange({ ...value, ...patch });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            aria-label="Search events"
            placeholder="Search by event, venue or code…"
            className="input py-3 pl-10"
            value={value.q ?? ''}
            onChange={(e) => set({ q: e.target.value })}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className={`btn-secondary flex-1 sm:flex-none ${showMore ? 'border-violet-400/50 bg-violet-500/10' : ''}`}
            aria-expanded={showMore}
            onClick={() => setShowMore((s) => !s)}
          >
            <SlidersHorizontal className="size-4" /> Filters
          </button>
          {hasActiveFilters(value) && (
            <button type="button" className="btn-ghost" onClick={() => onChange({})}>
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
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                active
                  ? 'border-transparent bg-white text-slate-900'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {Icon && <Icon className="size-3.5" />}
              {cat ? categoryStyles[cat].label : 'All'}
            </button>
          );
        })}
      </div>

      {showMore && (
        <div className="card grid animate-fade-in gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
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
