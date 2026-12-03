import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Footer from '../components/Footer';

describe('Footer', () => {
  it('renders the EduSetu brand and legal links', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );
    expect(screen.getByText(/EduSetu/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });
});
