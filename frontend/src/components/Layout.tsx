import { Outlet } from 'react-router-dom';
import { Logo, Navbar } from './Navbar';

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
        <Outlet />
      </main>
      <footer className="no-print border-t border-line py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-8">
          <Logo className="text-2xl" />
          <span className="font-mono text-[11px] tracking-widest text-muted uppercase">Express · Prisma · React · Tailwind — built test-first</span>
        </div>
      </footer>
    </div>
  );
}
