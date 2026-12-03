import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi } from 'vitest';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Student One', role: 'student' },
    isAuthenticated: true,
    isLoading: false
  })
}));

// Replace the real page so the test focuses on the lazy/Suspense boundary.
vi.mock('../pages/StudentClasses', () => ({
  default: () => <div>Lazy student classes content</div>
}));

import ViewRenderer from '../router/ViewRenderer';

const baseProps = {
  user: { id: 1, name: 'Student One', role: 'student' },
  isAuthenticated: true,
  compareList: [],
  setCompareList: vi.fn(),
  navigate: vi.fn(),
  navigateToTutor: vi.fn(),
  navigateToClassroom: vi.fn(),
  navigateAdmin: vi.fn(),
  onLoginSuccess: vi.fn()
};

describe('lazy route loading', () => {
  it('resolves a lazy page behind Suspense', async () => {
    render(
      <MemoryRouter initialEntries={['/student/classes']}>
        <ViewRenderer {...baseProps} />
      </MemoryRouter>
    );

    expect(await screen.findByText('Lazy student classes content')).toBeInTheDocument();
  });
});
