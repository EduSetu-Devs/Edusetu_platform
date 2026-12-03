import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ViewRenderer from '../router/ViewRenderer';

vi.mock('../components/Hero3DScene', () => ({
  default: () => <div data-testid="hero-3d-mock" />
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false
  })
}));

describe('ViewRenderer', () => {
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

  it('renders HomePage for home route', () => {
    render(<ViewRenderer {...baseProps} route={{ view: 'home', adminTab: 'overview' }} />);
    expect(screen.getByText('Unified Learning & School Operations')).toBeInTheDocument();
  });

  it('renders TermsPage for terms route', () => {
    render(<ViewRenderer {...baseProps} route={{ view: 'terms', adminTab: 'overview' }} />);
    expect(screen.getByText(/Terms of Service/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated access on protected route', () => {
    const navigate = vi.fn();
    render(<ViewRenderer {...baseProps} navigate={navigate} route={{ view: 'student-dashboard', adminTab: 'overview' }} />);
    expect(navigate).toHaveBeenCalledWith('login');
  });
});
