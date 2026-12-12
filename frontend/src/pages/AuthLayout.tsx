import type { ReactNode } from 'react';
import { Logo } from '../components/Navbar';
import { ThemeToggle } from '../theme/ThemeContext';

/** A decorative sample ticket for the auth screens. */
function SampleTicket() {
  return (
    <div className="card w-full max-w-sm rotate-[-3deg] overflow-visible">
      <div className="px-6 pt-6 pb-5">
        <div className="eyebrow">Admit one · Row F · Seat 12</div>
        <p className="mt-3 font-serif text-3xl leading-tight font-medium">Monsoon Jazz Evening</p>
        <p className="mt-1 text-sm text-muted">NCPA, Mumbai</p>
        <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
          <div>
            <div className="eyebrow">Date</div>
            <div className="mt-1 font-medium">30 Dec</div>
          </div>
          <div>
            <div className="eyebrow">Doors</div>
            <div className="mt-1 font-medium">7:00 pm</div>
          </div>
          <div>
            <div className="eyebrow">Gate</div>
            <div className="mt-1 font-medium">B</div>
          </div>
        </div>
      </div>
      <div className="perforation" />
      <div className="flex items-center justify-between px-6 py-4">
        <span className="font-mono text-xs tracking-widest text-muted">TH-8F2A-JAZZ</span>
        <div className="flex h-8 items-end gap-[3px]" aria-hidden="true">
          {[3, 6, 2, 7, 4, 8, 3, 5, 7, 2, 6, 4, 8, 3, 6].map((h, i) => (
            <span key={i} className="w-[3px] bg-ink" style={{ height: `${h * 12}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Split-screen shell for the login and register pages. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-surface-2 p-12 lg:flex">
        <Logo />
        <div>
          <h1 className="max-w-md text-5xl leading-[1.05] font-medium">
            Good seats go <em className="text-accent">fast.</em>
          </h1>
          <p className="mt-4 max-w-sm text-muted">
            Concerts, conferences, sports and theatre. Find what&apos;s on, book in seconds, keep your tickets in one
            place.
          </p>
          <div className="mt-12 flex justify-center">
            <SampleTicket />
          </div>
        </div>
        <p className="text-xs text-muted">© {new Date().getFullYear()} TicketHub</p>
      </aside>

      <section className="relative flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm animate-pop-in">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h2 className="text-4xl font-medium">{title}</h2>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </div>
  );
}
