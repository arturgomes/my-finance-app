import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PublicHeader } from './PublicHeader';

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('PublicHeader', () => {
  it('should render app title', () => {
    renderWithRouter(<PublicHeader />);
    expect(screen.getByText('My Billings')).toBeInTheDocument();
  });

  it('should render sign in button with correct link', () => {
    renderWithRouter(<PublicHeader />);
    const signInButton = screen.getByRole('link', { name: /entrar/i });
    expect(signInButton).toBeInTheDocument();
    expect(signInButton).toHaveAttribute('href', '/login');
  });

  it('should render sign up button with correct link', () => {
    renderWithRouter(<PublicHeader />);
    const signUpButton = screen.getByRole('link', { name: /cadastrar/i });
    expect(signUpButton).toBeInTheDocument();
    expect(signUpButton).toHaveAttribute('href', '/register');
  });

  it('should have sticky positioning', () => {
    renderWithRouter(<PublicHeader />);
    const header = screen.getByRole('banner');
    expect(header).toHaveClass('sticky');
  });
});
