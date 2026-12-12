import { LogOut, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `relative py-1 text-sm font-semibold transition ${isActive ? 'text-ink' : 'text-muted hover:text-ink-soft'} ${
    isActive ? 'after:absolute after:inset-x-0 after:-bottom-[21px] after:h-[3px] after:bg-red' : ''
  }`;

export function Logo({ className = 'text-[2rem]' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 font-display leading-none tracking-[0.04em] text-red ${className}`}>
      <svg viewBox="0 0 32 32" className="size-[0.9em]" aria-hidden="true">
        <path d="M5 9a2 2 0 0 0 2-2h18a2 2 0 0 0 2 2v4a2.6 2.6 0 0 0 0 6v4a2 2 0 0 0-2 2H7a2 2 0 0 0-2-2v-4a2.6 2.6 0 0 0 0-6z" fill="currentColor" />
        <path d="M20 8.5v15" stroke="#0b0b0b" strokeWidth="1.6" strokeDasharray="1.8 1.8" />
      </svg>
      TicketHub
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
  const [scrolled, setScrolled] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <header
      className={`no-print sticky top-0 z-40 transition-colors duration-300 ${
        scrolled ? 'border-b border-line bg-bg/95 backdrop-blur-md' : 'border-b border-transparent bg-gradient-to-b from-black to-transparent'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-10 px-4 sm:px-8">
        <NavLink to="/" aria-label="TicketHub home">
          <Logo />
        </NavLink>

        <nav className="hidden items-center gap-7 md:flex">{links}</nav>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <div className="text-right leading-tight">
            <div className="text-sm font-semibold">{user?.name}</div>
            <div className="font-mono text-[10px] tracking-widest text-muted uppercase">{isAdmin ? 'Administrator' : 'Member'}</div>
          </div>
          <span className="grid size-9 place-items-center rounded-md bg-red font-display text-lg text-white">{initials(user?.name)}</span>
          <button type="button" onClick={logout} className="btn-ghost size-9 p-0" aria-label="Log out" title="Log out">
            <LogOut className="size-4" />
          </button>
        </div>

        <button
          type="button"
          className="btn-ghost ml-auto size-10 p-0 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="animate-fade-in border-t border-line bg-bg px-4 pt-3 pb-4 md:hidden">
          <nav className="flex flex-col gap-3 py-2">{links}</nav>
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
