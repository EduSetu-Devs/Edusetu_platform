import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect } from 'vitest';
import RouteAnnouncer from '../components/RouteAnnouncer';
import SkipLink from '../components/SkipLink';

describe('RouteAnnouncer', () => {
  it('announces the title of the active view', () => {
    render(
      <MemoryRouter initialEntries={['/student/attendance']}>
        <RouteAnnouncer />
      </MemoryRouter>
    );

    expect(screen.getByTestId('route-announcer')).toHaveTextContent('Attendance');
  });

  it('falls back to the site name for unknown views', () => {
    render(
      <MemoryRouter initialEntries={['/not-a-real-view']}>
        <RouteAnnouncer />
      </MemoryRouter>
    );

    expect(screen.getByTestId('route-announcer')).toHaveTextContent('EduSetu');
  });
});

describe('SkipLink', () => {
  it('points at the main content landmark', () => {
    render(<SkipLink />);
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#main-content');
  });
});
