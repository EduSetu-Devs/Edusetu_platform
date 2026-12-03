import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import LoginPage from '../pages/LoginPage';
import { ToastProvider } from '../components/ui/Toast';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    login: vi.fn().mockResolvedValue({ success: false, error: 'Invalid credentials' }),
    adminLogin: vi.fn(),
    loginWithGoogle: vi.fn(),
    authError: null,
    setAuthError: vi.fn()
  })
}));

describe('LoginPage', () => {
  it('renders role switcher tabs and switches portal headings', () => {
    render(
      <ToastProvider>
        <LoginPage onLoginSuccess={vi.fn()} onNavigateToRegister={vi.fn()} />
      </ToastProvider>
    );

    expect(screen.getByText('Student Portal')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Teacher'));
    expect(screen.getByText('Teacher Portal')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Parent'));
    expect(screen.getByText('Parent Portal')).toBeInTheDocument();
  });

  it('triggers Create Account navigation', () => {
    const onNavigateToRegister = vi.fn();
    render(
      <ToastProvider>
        <LoginPage onLoginSuccess={vi.fn()} onNavigateToRegister={onNavigateToRegister} />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Create Account'));
    expect(onNavigateToRegister).toHaveBeenCalled();
  });
});
