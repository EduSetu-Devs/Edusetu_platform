import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import HomePage from '../pages/HomePage';

vi.mock('../components/Hero3DScene', () => ({
  default: () => <div data-testid="hero-3d-mock" />
}));

describe('HomePage', () => {
  it('renders unauthenticated hero CTAs and triggers navigation', () => {
    const onNavigate = vi.fn();
    render(<HomePage isAuthenticated={false} userRole={null} onNavigate={onNavigate} />);

    expect(screen.getByText('Unified Learning & School Operations')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Create Account'));
    expect(onNavigate).toHaveBeenCalledWith('register');

    fireEvent.click(screen.getByText('Sign In to Your Role'));
    expect(onNavigate).toHaveBeenCalledWith('login');
  });

  it('renders role-specific quick actions when authenticated', () => {
    const onNavigate = vi.fn();
    render(<HomePage isAuthenticated userRole="student" onNavigate={onNavigate} />);

    expect(screen.getByText('Student Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Marks & Grades')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Student Dashboard'));
    expect(onNavigate).toHaveBeenCalledWith('student-dashboard');
  });
});
