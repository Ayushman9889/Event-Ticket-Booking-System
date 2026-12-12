import { CalendarPlus, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { downloadIcs } from '../lib/calendar';
import type { TicketEvent } from '../types';

/** "Add to calendar" (.ics) and "Copy link" buttons for an event. */
export function ShareActions({ event, link = true }: { event: TicketEvent; link?: boolean }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/events/${event.id}`);
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy the link');
    }
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn-secondary" onClick={() => downloadIcs(event)}>
        <CalendarPlus className="size-4" /> Add to calendar
      </button>
      {link && (
        <button type="button" className="btn-secondary" onClick={copy}>
          <Link2 className="size-4" /> Copy link
        </button>
      )}
    </div>
  );
}
