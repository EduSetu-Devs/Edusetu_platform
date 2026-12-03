import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAppRouter } from '../hooks/useAppRouter';

const Probe = () => {
  const { currentView, route, navigate, navigateToTutor, navigateAdmin } = useAppRouter();
  const location = useLocation();

  return (
    <div>
      <span data-testid="view">{currentView}</span>
      <span data-testid="path">{location.pathname}</span>
      <span data-testid="admin-tab">{route.adminTab}</span>
      <button onClick={() => navigate('find-tutors')}>find tutors</button>
      <button onClick={() => navigateToTutor(7)}>open tutor</button>
      <button onClick={() => navigateAdmin('students')}>admin students</button>
    </div>
  );
};

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Probe />
    </MemoryRouter>
  );

describe('useAppRouter (React Router adapter)', () => {
  beforeEach(() => {
    vi.stubGlobal('scrollTo', vi.fn());
  });

  it('derives the view from the current location', () => {
    renderAt('/student/attendance');
    expect(screen.getByTestId('view')).toHaveTextContent('student-attendance');
    expect(screen.getByTestId('path')).toHaveTextContent('/student/attendance');
  });

  it('navigates by view name through React Router', () => {
    renderAt('/');
    fireEvent.click(screen.getByText('find tutors'));
    expect(screen.getByTestId('path')).toHaveTextContent('/find-tutor');
    expect(screen.getByTestId('view')).toHaveTextContent('find-tutors');
  });

  it('navigates to tutor and admin routes', () => {
    renderAt('/');
    fireEvent.click(screen.getByText('open tutor'));
    expect(screen.getByTestId('path')).toHaveTextContent('/tutor/7');
    expect(screen.getByTestId('view')).toHaveTextContent('tutor-detail');

    fireEvent.click(screen.getByText('admin students'));
    expect(screen.getByTestId('path')).toHaveTextContent('/admin/students');
    expect(screen.getByTestId('view')).toHaveTextContent('admin-dashboard');
    expect(screen.getByTestId('admin-tab')).toHaveTextContent('students');
  });

  it('scrolls to the top on navigation', () => {
    renderAt('/');
    fireEvent.click(screen.getByText('find tutors'));
    expect(window.scrollTo).toHaveBeenCalled();
  });
});
