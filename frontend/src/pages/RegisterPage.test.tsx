import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { api, tokenStore } from '../lib/api';
import { renderWithProviders } from '../test/utils';
import { RegisterPage } from './RegisterPage';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, register: vi.fn(), me: vi.fn() } };
});

describe('RegisterPage', () => {
  it('registers and starts a session', async () => {
    vi.mocked(api.register).mockResolvedValue({
      token: 'new-token',
      user: { id: 'u1', name: 'Grace', email: 'grace@example.com', role: 'USER' },
    });
    renderWithProviders(<RegisterPage />, { route: '/register' });

    await userEvent.type(screen.getByLabelText(/full name/i), 'Grace');
    await userEvent.type(screen.getByLabelText(/email/i), 'grace@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'LongPassword1');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(api.register).toHaveBeenCalledWith({ name: 'Grace', email: 'grace@example.com', password: 'LongPassword1' });
    await waitFor(() => expect(tokenStore.get()).toBe('new-token'));
  });
});
