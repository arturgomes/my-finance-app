import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HeroSection } from './HeroSection';

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('HeroSection', () => {
  it('should render main headline', () => {
    renderWithRouter(<HeroSection />);
    expect(screen.getByText(/Controle suas finanças/i)).toBeInTheDocument();
  });

  it('should render subheadline', () => {
    renderWithRouter(<HeroSection />);
    expect(screen.getByText(/Gerencie suas despesas/i)).toBeInTheDocument();
  });

  it('should render primary CTA button', () => {
    renderWithRouter(<HeroSection />);
    const button = screen.getByRole('link', { name: /começar gratuitamente/i });
    expect(button).toBeInTheDocument();
  });

  it('should link CTA to register page', () => {
    renderWithRouter(<HeroSection />);
    const button = screen.getByRole('link', { name: /começar gratuitamente/i });
    expect(button).toHaveAttribute('href', '/register');
  });

  it('should have hero section styling', () => {
    renderWithRouter(<HeroSection />);
    const section = screen.getByRole('region', { name: /hero/i });
    expect(section).toBeInTheDocument();
  });
});
