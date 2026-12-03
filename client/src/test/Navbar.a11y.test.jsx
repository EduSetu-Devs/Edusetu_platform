import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Asha Student', role: 'student' },
    isAuthenticated: true,
    logout: vi.fn()
  })
}));

vi.mock('./NotificationBell', () => ({
  default: () => <span data-testid="notification-bell" />
}));

import Navbar from '../components/Navbar';

expect.extend({ toHaveNoViolations });

describe('Navbar navigation semantics', () => {
  it('renders role destinations as anchors with aria-current on the active one', () => {
    render(
      <MemoryRouter>
        <Navbar currentView="student-homework" />
      </MemoryRouter>
    );

    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Dashboard$/ })).toHaveAttribute('href', '/student');
    expect(screen.getByRole('link', { name: /^Homework$/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /^Marks$/ })).not.toHaveAttribute('aria-current');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <Navbar currentView="student-dashboard" />
      </MemoryRouter>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
