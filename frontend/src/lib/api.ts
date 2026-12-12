import type { Booking, EventInput, EventSearch, SalesStats, TicketEvent, User } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL ?? '';
const TOKEN_KEY = 'tickethub.token';

/** Error thrown for any non-2xx API response. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: { field?: string; message: string }[];

  constructor(status: number, code: string, message: string, details?: { field?: string; message: string }[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Fired when the server rejects our token so the app can log out. */
export const AUTH_EXPIRED_EVENT = 'tickethub:auth-expired';

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = tokenStore.get();
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the server. Is the API running?');
  }

  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token) window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    const error = data?.error ?? {};
    throw new ApiError(response.status, error.code ?? 'UNKNOWN', error.message ?? 'Request failed', error.details);
  }
  return data as T;
}

/** Builds a query string, skipping empty values. */
export function toQuery(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, value);
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

type AuthResponse = { token: string; user: User };

export const api = {
  register: (body: { name: string; email: string; password: string }) =>
    request<AuthResponse>('/api/auth/register', { method: 'POST', body }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body }),
  me: () => request<{ user: User }>('/api/auth/me'),

  listEvents: (opts: { includePast?: boolean } = {}) =>
    request<TicketEvent[]>(`/api/events${toQuery({ includePast: opts.includePast ? 'true' : undefined })}`),
  searchEvents: (filters: EventSearch) =>
    request<TicketEvent[]>(`/api/events/search${toQuery({ ...filters })}`),
  getEvent: (id: string) => request<TicketEvent>(`/api/events/${id}`),
  createEvent: (body: EventInput) => request<TicketEvent>('/api/events', { method: 'POST', body }),
  updateEvent: (id: string, body: Partial<EventInput>) =>
    request<TicketEvent>(`/api/events/${id}`, { method: 'PUT', body }),
  deleteEvent: (id: string) => request<void>(`/api/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: string, seats: number) =>
    request<TicketEvent>(`/api/events/${id}/add-seats`, { method: 'POST', body: { seats } }),

  bookEvent: (id: string, tickets: number) =>
    request<Booking>(`/api/events/${id}/book`, { method: 'POST', body: { tickets } }),
  getBooking: (id: string) => request<Booking>(`/api/bookings/${id}`),
  myBookings: () => request<Booking[]>('/api/bookings/me'),
  cancelBooking: (id: string) => request<Booking>(`/api/bookings/${id}/cancel`, { method: 'POST' }),

  adminStats: () => request<SalesStats>('/api/admin/stats'),
};
