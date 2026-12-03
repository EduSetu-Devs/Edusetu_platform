import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi } from 'vitest';
import ViewRenderer from '../router/ViewRenderer';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false
  })
}));

const baseProps = {
  user: null,
  isAuthenticated: false,
  compareList: [],
  setCompareList: vi.fn(),
  navigate: vi.fn(),
  navigateToTutor: vi.fn(),
  navigateToClassroom: vi.fn(),
  navigateAdmin: vi.fn(),
  onLoginSuccess: vi.fn()
};

const renderAt = (path, props = {}) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ViewRenderer {...baseProps} {...props} />
    </MemoryRouter>
  );

describe('ViewRenderer', () => {
  it('renders HomePage for the home route', () => {
    renderAt('/');
    expect(screen.getByText('Unified Learning & School Operations')).toBeInTheDocument();
  });

  it('renders TermsPage for the terms route', () => {
    renderAt('/terms');
    expect(screen.getByText(/Terms of Service/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated access on a protected route', () => {
    const navigate = vi.fn();
    renderAt('/student', { navigate });
    expect(navigate).toHaveBeenCalledWith('login');
  });

  it('renders a 404 page for an unknown route instead of a blank screen', () => {
    renderAt('/definitely-not-a-page');
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });

  it('renders a 404 page for a non-numeric tutor id', () => {
    renderAt('/tutor/not-a-number');
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });
});
