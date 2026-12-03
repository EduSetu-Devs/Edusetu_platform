import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';
import ProgressRing from '../components/ProgressRing';
import StatCard from '../components/StatCard';

expect.extend({ toHaveNoViolations });

describe('ProgressRing', () => {
  it('exposes progressbar semantics and clamps the value', () => {
    render(<ProgressRing value={150} ariaLabel="Attendance" />);
    const ring = screen.getByRole('progressbar', { name: 'Attendance' });
    expect(ring).toHaveAttribute('aria-valuenow', '100');
    expect(ring).toHaveAttribute('aria-valuemax', '100');
  });

  it('renders a clean, accessible ring', async () => {
    const { container } = render(<ProgressRing value={75} ariaLabel="Attendance" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('StatCard', () => {
  it('renders label, value, and sub', () => {
    render(<StatCard label="Students" value={120} sub="enrolled" />);
    expect(screen.getByText('Students')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
    expect(screen.getByText('enrolled')).toBeInTheDocument();
  });
});
