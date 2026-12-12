import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import type { TicketEvent } from '../types';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

export function AddSeatsDialog({ event, onClose }: { event: TicketEvent; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [seats, setSeats] = useState('50');

  const add = useMutation({
    mutationFn: () => api.addSeats(event.id, Number(seats)),
    onSuccess: (updated) => {
      toast.success(`${event.name} now has ${updated.seatsAvailable} seats available`);
      queryClient.invalidateQueries({ queryKey: ['events'] });
      onClose();
    },
  });

  return (
    <Modal title="Add seats" onClose={onClose} size="sm">
      <p className="text-sm text-slate-400">
        <span className="font-semibold text-white">{event.name}</span> currently has {event.seatsAvailable} seats
        available.
      </p>
      <form
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          add.mutate();
        }}
      >
        <label className="label" htmlFor="add-seats">
          Seats to add
        </label>
        <input id="add-seats" type="number" min={1} step={1} className="input" value={seats} onChange={(e) => setSeats(e.target.value)} />
        {add.isError && (
          <p role="alert" className="mt-3 rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {errorMessage(add.error)}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={add.isPending}>
            {add.isPending && <Spinner />} Add seats
          </button>
        </div>
      </form>
    </Modal>
  );
}
