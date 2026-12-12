const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

export const formatPrice = (amount: number) => currency.format(amount);

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

export const formatDay = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: '2-digit' });
export const formatWeekday = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'short' });
export const formatMonth = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { month: 'short' });
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

/** Converts an ISO string to the value format of <input type="datetime-local">. */
export function toDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 18/12 */
export const formatNumericDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit' });

/** Splits a title so the last word can be set in outline type. */
export function splitTitle(name: string): [string, string] {
  const words = name.split(' ');
  if (words.length < 2) return [name, ''];
  return [words.slice(0, -1).join(' '), words.at(-1)!];
}
