import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { api, tokenStore } from '../lib/api';
import { AuthProvider } from './AuthContext';
import { RequireAdmin, RequireAuth } from './RouteGuards';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, me: vi.fn() } };
});

const renderAt = (path: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<p>Login screen</p>} />
            <Route element={<RequireAuth />}>
              <Route path="/" element={<p>Home screen</p>} />
              <Route element={<RequireAdmin />}>
                <Route path="/admin" element={<p>Admin screen</p>} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe('route guards', () => {
  it('redirects anonymous visitors to the login page', () => {
    renderAt('/');
    expect(screen.getByText('Login screen')).toBeInTheDocument();
  });

  it('restores the session from a stored token', async () => {
    tokenStore.set('token');
    vi.mocked(api.me).mockResolvedValue({ user: { id: 'u1', name: 'A', email: 'a@x.io', role: 'USER' } });
    renderAt('/');
    expect(await screen.findByText('Home screen')).toBeInTheDocument();
  });

  it('keeps regular users out of the admin area', async () => {
    tokenStore.set('token');
    vi.mocked(api.me).mockResolvedValue({ user: { id: 'u1', name: 'A', email: 'a@x.io', role: 'USER' } });
    renderAt('/admin');
    expect(await screen.findByText('Home screen')).toBeInTheDocument();
  });

  it('lets admins into the admin area', async () => {
    tokenStore.set('token');
    vi.mocked(api.me).mockResolvedValue({ user: { id: 'u1', name: 'A', email: 'a@x.io', role: 'ADMIN' } });
    renderAt('/admin');
    expect(await screen.findByText('Admin screen')).toBeInTheDocument();
  });
});
