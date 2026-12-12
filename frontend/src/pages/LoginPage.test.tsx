import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { api, ApiError, tokenStore } from '../lib/api';
import { renderWithProviders } from '../test/utils';
import { LoginPage } from './LoginPage';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, login: vi.fn(), me: vi.fn() } };
});

describe('LoginPage', () => {
  it('logs in and stores the token', async () => {
    vi.mocked(api.login).mockResolvedValue({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Ada', email: 'ada@example.com', role: 'USER' },
    });
    renderWithProviders(<LoginPage />, { route: '/login' });

    await userEvent.type(screen.getByLabelText(/email/i), 'ada@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'Secret123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(api.login).toHaveBeenCalledWith({ email: 'ada@example.com', password: 'Secret123' });
    await waitFor(() => expect(tokenStore.get()).toBe('jwt-token'));
  });

  it('shows an error for invalid credentials', async () => {
    vi.mocked(api.login).mockRejectedValue(new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'));
    renderWithProviders(<LoginPage />, { route: '/login' });

    await userEvent.type(screen.getByLabelText(/email/i), 'ada@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'nope');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(tokenStore.get()).toBeNull();
  });
});
