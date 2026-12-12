import type { TicketEvent } from '../types';

const DEFAULT_DURATION_HOURS = 3;

/** 20300305T193000Z */
const icsDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Escapes text per RFC 5545 (backslash, comma, semicolon, newline). */
const escapeText = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\;').replace(/\r?\n/g, '\\n');

/** Builds an iCalendar file for an event so users can add it to their calendar. */
export function buildIcs(event: Pick<TicketEvent, 'id' | 'name' | 'venue' | 'startsAt' | 'description'>): string {
  const start = new Date(event.startsAt);
  const end = new Date(start.getTime() + DEFAULT_DURATION_HOURS * 3_600_000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TicketHub//Event Tickets//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@tickethub`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escapeText(event.name)}`,
    `LOCATION:${escapeText(event.venue)}`,
    `DESCRIPTION:${escapeText(event.description ?? '')}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

/** Triggers a download of the event's .ics file. */
export function downloadIcs(event: Parameters<typeof buildIcs>[0]): void {
  const url = URL.createObjectURL(new Blob([buildIcs(event)], { type: 'text/calendar;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), {
    href: url,
    download: `${event.name.replace(/[^\w]+/g, '-').toLowerCase()}.ics`,
  });
  link.click();
  URL.revokeObjectURL(url);
}
