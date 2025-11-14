import { render, screen } from '@testing-library/react';
import { Receipt } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { FeatureCard } from './FeatureCard';

describe('FeatureCard', () => {
  const TITLE = 'Rastreamento de Transações';
  const DESCRIPTION = 'Categorize e acompanhe todas as suas despesas';

  it('should render feature title', () => {
    render(<FeatureCard icon={Receipt} title={TITLE} description={DESCRIPTION} />);
    expect(screen.getByText(TITLE)).toBeInTheDocument();
  });

  it('should render feature description', () => {
    render(<FeatureCard icon={Receipt} title={TITLE} description={DESCRIPTION} />);
    expect(screen.getByText(DESCRIPTION)).toBeInTheDocument();
  });

  it('should render icon', () => {
    const { container } = render(
      <FeatureCard icon={Receipt} title={TITLE} description={DESCRIPTION} />
    );
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('should have proper card styling', () => {
    const { container } = render(
      <FeatureCard icon={Receipt} title={TITLE} description={DESCRIPTION} />
    );
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('bg-white');
    expect(card).toHaveClass('rounded-lg');
  });
});
