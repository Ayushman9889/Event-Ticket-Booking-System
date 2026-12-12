import type { EventSearch } from '../types';

/** True when any search/filter field has a value. */
export const hasActiveFilters = (f: EventSearch) => Object.values(f).some((v) => v !== undefined && v !== '');
