import { describe, expect, it } from 'vitest';
import { makeEvent } from '../test/utils';
import { buildIcs } from './calendar';

describe('buildIcs', () => {
  const event = makeEvent({
    id: 'evt-9',
    name: 'Jazz, Live; Late',
    venue: 'Blue Note',
    startsAt: '2030-03-05T19:30:00.000Z',
  });

  it('produces a valid VEVENT with UTC times', () => {
    const ics = buildIcs(event);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20300305T193000Z');
    expect(ics).toContain('DTEND:20300305T223000Z');
    expect(ics).toContain('LOCATION:Blue Note');
    expect(ics).toContain('UID:evt-9@tickethub');
    expect(ics.split('\r\n').at(-2)).toBe('END:VCALENDAR');
  });

  it('escapes commas and semicolons in text fields', () => {
    expect(buildIcs(event)).toContain('SUMMARY:Jazz\\, Live\; Late');
  });
});
