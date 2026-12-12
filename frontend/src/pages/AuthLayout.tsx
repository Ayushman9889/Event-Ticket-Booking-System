import type { ReactNode } from 'react';
import { Barcode } from '../components/Barcode';
import { Logo } from '../components/Navbar';

/** A red printed ticket (inspired by the poster-style sample). */
function RedTicket() {
  return (
    <div className="grain relative w-64 rotate-[-9deg] rounded-md bg-ticket-red text-white shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)]">
      <div className="px-5 pt-4 pb-4">
        <div className="flex justify-between font-mono text-[9px] tracking-widest text-white/80">
          <span>05/06</span>
          <span>15:30</span>
        </div>
        <Barcode value="NEON-NIGHTS" className="mt-2 h-10 w-full text-black/85" />
      </div>
      <div className="perforation text-white" style={{ '--bg': '#7a0d10' } as React.CSSProperties} />
      <div className="relative h-72 overflow-hidden px-5 pt-5">
        <p className="font-mono text-[9px] leading-relaxed tracking-wider text-white/85">
          HAND THE TICKET
          <br />
          UPON ARRIVAL
        </p>
        <div className="absolute bottom-4 left-4 font-display leading-[0.85]">
          <div className="text-6xl">NEON</div>
          <div className="text-outline text-6xl">NIGHTS</div>
          <div className="mt-2 font-mono text-[10px] tracking-widest text-white/80">SKYLINE ARENA · MUMBAI</div>
        </div>
        <svg viewBox="0 0 100 100" className="absolute -top-2 -right-10 size-48 text-black/70" aria-hidden="true">
          <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="0.3" />
          <circle cx="50" cy="50" r="8" fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}

/** A black ticket with red accents and a QR stub (inspired by the horror-fest sample). */
function BlackTicket() {
  return (
    <div className="relative flex w-[26rem] rotate-[14deg] rounded-md bg-[#0d0d0d] text-white shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]">
      <div className="relative flex-1 overflow-hidden p-5">
        <span className="pointer-events-none absolute -bottom-6 -left-2 font-display text-[9rem] leading-none text-red/70 italic">Fest</span>
        <div className="relative">
          <div className="font-mono text-[9px] tracking-widest text-white/60">FILM FEST · 2027</div>
          <div className="mt-3 font-mono text-[9px] text-red">18:00 – 22:30</div>
          <div className="font-display text-4xl leading-[0.9]">NEVER-ENDING</div>
          <div className="font-display text-4xl leading-[0.9] text-red">HORROR</div>
          <div className="mt-3 flex gap-5 font-mono text-[9px] tracking-wider text-white/70">
            <span>THE SHINING</span>
            <span>GET OUT</span>
          </div>
        </div>
      </div>
      <div className="perforation-y flex w-28 flex-col items-center justify-center gap-2 text-white" style={{ '--bg': '#7a0d10' } as React.CSSProperties}>
        <div className="grid grid-cols-5 gap-[2px] bg-white p-1.5" aria-hidden="true">
          {[1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1].map((on, i) => (
            <span key={i} className={`size-2 ${on ? 'bg-black' : 'bg-white'}`} />
          ))}
        </div>
        <span className="font-mono text-[8px] tracking-widest text-white/60">ADMIT ONE</span>
      </div>
    </div>
  );
}

/** Split-screen shell for the login and register pages. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="grain relative hidden flex-col justify-between overflow-hidden bg-[#7a0d10] p-12 lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,transparent_30%,rgba(0,0,0,0.65))]" aria-hidden="true" />
        <div className="relative">
          <Logo className="text-4xl text-white" />
        </div>
        <div className="relative flex h-[26rem] items-center justify-center" aria-hidden="true">
          <div className="absolute left-6 top-6">
            <RedTicket />
          </div>
          <div className="absolute right-0 bottom-6">
            <BlackTicket />
          </div>
        </div>
        <div className="relative">
          <h1 className="text-7xl text-white">
            Good seats <span className="text-outline">go fast.</span>
          </h1>
          <p className="mt-3 max-w-md text-white/75">Concerts, conferences, sports and theatre. Book in seconds and keep every ticket in one place.</p>
        </div>
      </aside>

      <section className="relative flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm animate-pop-in">
          <div className="mb-10 lg:hidden">
            <Logo className="text-4xl" />
          </div>
          <h2 className="text-6xl">{title}</h2>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </div>
  );
}
