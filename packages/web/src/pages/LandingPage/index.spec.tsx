import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LandingPage } from './index';

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('LandingPage', () => {
  it('should render hero section', () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getByText(/Controle suas finanças/i)).toBeInTheDocument();
  });

  it('should render features section', () => {
    renderWithRouter(<LandingPage />);
    expect(
      screen.getByRole('heading', { name: /Funcionalidades que simplificam/i })
    ).toBeInTheDocument();
  });

  it('should render all 6 features', () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getByText('Rastreamento de Transações')).toBeInTheDocument();
    expect(screen.getByText('Orçamentos Inteligentes')).toBeInTheDocument();
    expect(screen.getByText('Planejamento de Metas')).toBeInTheDocument();
    expect(screen.getByText('Gestão de Empréstimos')).toBeInTheDocument();
    expect(screen.getByText('Agregação de Contas')).toBeInTheDocument();
    expect(screen.getByText('Relatórios Perspicazes')).toBeInTheDocument();
  });

  it('should render CTA button', () => {
    renderWithRouter(<LandingPage />);
    const buttons = screen.getAllByRole('link', { name: /começar gratuitamente/i });
    expect(buttons.length).toBeGreaterThan(0);
  });
});
