import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import RegisterPage from '../pages/RegisterPage';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    sendOtp: vi.fn().mockResolvedValue({ success: true }),
    verifyOtp: vi.fn().mockResolvedValue({ success: true }),
    loginWithGoogle: vi.fn().mockResolvedValue({ success: false }),
    authError: null,
    setAuthError: vi.fn()
  })
}));

describe('RegisterPage', () => {
  it('renders role selection cards and advances to registration form', () => {
    render(<RegisterPage onNavigateToLogin={vi.fn()} onRegisterSuccess={vi.fn()} />);

    expect(screen.getByText('Student')).toBeInTheDocument();
    expect(screen.getByText('Teacher / Faculty')).toBeInTheDocument();
    expect(screen.getByText('Parent / Guardian')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Teacher / Faculty'));
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    expect(screen.getByRole('heading', { name: /Create Teacher \/ Faculty Account/i })).toBeInTheDocument();
  });
});
