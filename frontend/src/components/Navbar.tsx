import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ThemeToggle } from '../theme/ThemeContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-ink text-on-ink' : 'text-muted hover:bg-surface-2 hover:text-ink'
  }`;

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="fill-ink" />
        <path d="M8 11a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H10a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4z" className="fill-bg" />
        <path d="M19 10v12" strokeWidth="1.4" strokeDasharray="1.6 1.6" className="stroke-ink" />
      </svg>
      <span className="font-serif text-xl font-medium tracking-tight">TicketHub</span>
    </span>
  );
}

const initials = (name = '') =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = (
    <>
      <NavLink to="/" end className={linkClass} onClick={close}>
        Events
      </NavLink>
      <NavLink to="/bookings" className={linkClass} onClick={close}>
        My Bookings
      </NavLink>
      {isAdmin && (
        <NavLink to="/admin" className={linkClass} onClick={close}>
          Admin
        </NavLink>
      )}
    </>
  );

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <NavLink to="/" aria-label="TicketHub home">
          <Logo />
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex">{links}</nav>

        <div className="hidden items-center gap-1 md:flex">
          <ThemeToggle />
          <div className="ml-2 flex items-center gap-2.5 border-l border-line pl-3">
            <span className="grid size-8 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
              {initials(user?.name)}
            </span>
            <div className="leading-tight">
              <div className="text-sm font-semibold">{user?.name}</div>
              <div className="text-xs text-muted">{isAdmin ? 'Administrator' : 'Member'}</div>
            </div>
            <button type="button" onClick={logout} className="btn-ghost size-9 p-0" aria-label="Log out" title="Log out">
              <LogOut className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center md:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="btn-ghost size-10 p-0"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="animate-fade-in border-t border-line px-4 pt-3 pb-4 md:hidden">
          <nav className="flex flex-col gap-1">{links}</nav>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="text-sm text-muted">{user?.email}</span>
            <button type="button" onClick={logout} className="btn-secondary">
              <LogOut className="size-4" /> Log out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
