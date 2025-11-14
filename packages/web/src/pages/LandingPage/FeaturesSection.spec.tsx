import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FeaturesSection } from './FeaturesSection';

describe('FeaturesSection', () => {
  it('should render section title', () => {
    render(<FeaturesSection />);
    expect(screen.getByText(/Funcionalidades/i)).toBeInTheDocument();
  });

  it('should render all 6 feature cards', () => {
    render(<FeaturesSection />);
    expect(screen.getByText('Rastreamento de Transações')).toBeInTheDocument();
    expect(screen.getByText('Orçamentos Inteligentes')).toBeInTheDocument();
    expect(screen.getByText('Planejamento de Metas')).toBeInTheDocument();
    expect(screen.getByText('Gestão de Empréstimos')).toBeInTheDocument();
    expect(screen.getByText('Agregação de Contas')).toBeInTheDocument();
    expect(screen.getByText('Relatórios Perspicazes')).toBeInTheDocument();
  });

  it('should have grid layout for features', () => {
    const { container } = render(<FeaturesSection />);
    const grid = container.querySelector('.grid');
    expect(grid).toBeInTheDocument();
  });

  it('should render feature descriptions', () => {
    render(<FeaturesSection />);
    expect(screen.getByText(/Categorize e acompanhe todas as suas despesas/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Defina orçamentos e monitore gastos em tempo real/i)
    ).toBeInTheDocument();
  });
});
