import { LayoutDashboard, LogOut, Menu, ShieldCheck, Ticket, TicketCheck, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
  }`;

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-white">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/30">
        <Ticket className="size-5" />
      </span>
      <span>
        Ticket<span className="text-violet-400">Hub</span>
      </span>
    </span>
  );
}

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = (
    <>
      <NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}>
        <LayoutDashboard className="size-4" /> Events
      </NavLink>
      <NavLink to="/bookings" className={linkClass} onClick={() => setOpen(false)}>
        <TicketCheck className="size-4" /> My Bookings
      </NavLink>
      {isAdmin && (
        <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>
          <ShieldCheck className="size-4" /> Admin
        </NavLink>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <NavLink to="/" aria-label="TicketHub home">
          <Logo />
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex">{links}</nav>

        <div className="hidden items-center gap-3 md:flex">
          <div className="text-right leading-tight">
            <div className="text-sm font-semibold text-white">{user?.name}</div>
            <div className="text-xs text-slate-500">{isAdmin ? 'Administrator' : user?.email}</div>
          </div>
          <button type="button" onClick={logout} className="btn-ghost" aria-label="Log out">
            <LogOut className="size-4" />
          </button>
        </div>

        <button
          type="button"
          className="btn-ghost md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="animate-fade-in border-t border-white/5 px-4 pt-2 pb-4 md:hidden">
          <nav className="flex flex-col gap-1">{links}</nav>
          <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3">
            <span className="text-sm text-slate-400">{user?.email}</span>
            <button type="button" onClick={logout} className="btn-secondary">
              <LogOut className="size-4" /> Log out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
