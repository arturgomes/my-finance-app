import { screen } from '@testing-library/dom';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ErrorFallback } from './ErrorFallback';

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

const mockError = new Error('Test error message');

describe('ErrorFallback', () => {
  it('renders error title and description', () => {
    renderWithRouter(<ErrorFallback error={mockError} />);

    expect(screen.getByText('Ops! Algo deu errado')).toBeInTheDocument();
    expect(screen.getByText('Ocorreu um erro inesperado nesta página.')).toBeInTheDocument();
  });

  it('renders page severity correctly', () => {
    renderWithRouter(<ErrorFallback error={mockError} severity="page" />);

    expect(screen.getByText('Ops! Algo deu errado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ir para dashboard/i })).toBeInTheDocument();
  });

  it('renders section severity correctly', () => {
    renderWithRouter(<ErrorFallback error={mockError} severity="section" />);

    expect(screen.getByText('Erro nesta seção')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ir para dashboard/i })).not.toBeInTheDocument();
  });

  it('renders widget severity correctly', () => {
    renderWithRouter(<ErrorFallback error={mockError} severity="widget" />);

    expect(screen.getByText('Erro ao carregar')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ir para dashboard/i })).not.toBeInTheDocument();
  });

  it('shows try again button when resetError is provided', () => {
    const resetError = vi.fn();
    renderWithRouter(<ErrorFallback error={mockError} resetError={resetError} />);

    const tryAgainButton = screen.getByRole('button', { name: /tentar novamente/i });
    expect(tryAgainButton).toBeInTheDocument();
  });

  it('calls resetError when try again button is clicked', async () => {
    const user = userEvent.setup();
    const resetError = vi.fn();

    renderWithRouter(<ErrorFallback error={mockError} resetError={resetError} />);

    const tryAgainButton = screen.getByRole('button', { name: /tentar novamente/i });
    await user.click(tryAgainButton);

    expect(resetError).toHaveBeenCalledTimes(1);
  });

  it('does not show try again button when resetError is not provided', () => {
    renderWithRouter(<ErrorFallback error={mockError} />);

    expect(screen.queryByRole('button', { name: /tentar novamente/i })).not.toBeInTheDocument();
  });

  it('shows home button only for page severity', () => {
    renderWithRouter(<ErrorFallback error={mockError} severity="page" />);
    expect(screen.getByRole('button', { name: /ir para dashboard/i })).toBeInTheDocument();

    const { container } = renderWithRouter(<ErrorFallback error={mockError} severity="section" />);
    expect(container.querySelector('button:has-text("Ir para Dashboard")')).not.toBeInTheDocument();
  });

  it('defaults to page severity when not specified', () => {
    renderWithRouter(<ErrorFallback error={mockError} />);

    expect(screen.getByText('Ops! Algo deu errado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ir para dashboard/i })).toBeInTheDocument();
  });

  it('renders with both resetError and severity', () => {
    const resetError = vi.fn();
    renderWithRouter(
      <ErrorFallback error={mockError} resetError={resetError} severity="section" />
    );

    expect(screen.getByRole('button', { name: /tentar novamente/i })).toBeInTheDocument();
    expect(screen.getByText('Erro nesta seção')).toBeInTheDocument();
  });
});
