import { CalendarX2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-20">
      <EmptyState
        icon={CalendarX2}
        title="Page not found"
        description="The page you're looking for doesn't exist."
        action={<Link to="/" className="btn-primary">Back to events</Link>}
      />
    </div>
  );
}
