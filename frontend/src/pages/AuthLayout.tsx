import { CalendarCheck2, ShieldCheck, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from '../components/Navbar';

/** Split-screen shell for the login and register pages. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-violet-700 via-fuchsia-700 to-rose-600 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_50%)]" />
        <div className="absolute -right-24 -bottom-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative">
          <Logo />
        </div>
        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-extrabold text-white">Live moments, booked in seconds.</h1>
          <p className="mt-4 text-lg text-white/80">
            Concerts, conferences, sports and theatre. Find what&apos;s on and grab your seats before they&apos;re gone.
          </p>
          <ul className="mt-8 space-y-3 text-white/90">
            <li className="flex items-center gap-3"><Sparkles className="size-5" /> Smart search by date, venue and price</li>
            <li className="flex items-center gap-3"><CalendarCheck2 className="size-5" /> Manage and cancel bookings anytime</li>
            <li className="flex items-center gap-3"><ShieldCheck className="size-5" /> Secure, token-based accounts</li>
          </ul>
        </div>
        <p className="relative text-sm text-white/60">© {new Date().getFullYear()} TicketHub</p>
      </aside>

      <section className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm animate-pop-in">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h2 className="text-3xl font-extrabold text-white">{title}</h2>
          <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </div>
  );
}
