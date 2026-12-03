import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect } from 'vitest';
import HomePage from '../pages/HomePage';

const renderHome = (props = {}) =>
  render(
    <MemoryRouter>
      <HomePage isAuthenticated={false} userRole={null} {...props} />
    </MemoryRouter>
  );

describe('HomePage', () => {
  it('renders unauthenticated hero CTAs as real links', () => {
    renderHome();

    expect(screen.getByText('Unified Learning & School Operations')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Create Account/i })).toHaveAttribute('href', '/register');
    expect(screen.getByRole('link', { name: /Sign In to Your Role/i })).toHaveAttribute('href', '/login');
  });

  it('renders role-specific quick actions when authenticated', () => {
    renderHome({ isAuthenticated: true, userRole: 'student' });

    expect(screen.getByText('Student Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Marks & Grades')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Student Dashboard/i })).toHaveAttribute('href', '/student');
  });
});
