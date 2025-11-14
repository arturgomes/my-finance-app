import { screen } from '@testing-library/dom';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UsageProgressBar } from './UsageProgressBar';

describe('UsageProgressBar', () => {
  it('renders resource label and current/limit values', () => {
    render(<UsageProgressBar label="Transações" current={50} limit={100} />);

    expect(screen.getByText('Transações')).toBeInTheDocument();
    expect(screen.getByText('50 / 100')).toBeInTheDocument();
  });

  it('calculates percentage correctly', () => {
    const { container } = render(<UsageProgressBar label="Transações" current={50} limit={100} />);

    const progressBar = container.querySelector('[role="progressbar"]');
    expect(progressBar).toHaveAttribute('aria-valuenow', '50');
  });

  it('shows green color when usage is below 80%', () => {
    const { container } = render(<UsageProgressBar label="Transações" current={50} limit={100} />);

    const progressBarFill = container.querySelector('.bg-green-500');
    expect(progressBarFill).toBeInTheDocument();
  });

  it('shows yellow color when usage is 80-99%', () => {
    const { container } = render(<UsageProgressBar label="Transações" current={85} limit={100} />);

    const progressBarFill = container.querySelector('.bg-yellow-500');
    expect(progressBarFill).toBeInTheDocument();
  });

  it('shows red color when usage is 100% or more', () => {
    const { container } = render(<UsageProgressBar label="Transações" current={100} limit={100} />);

    const progressBarFill = container.querySelector('.bg-red-500');
    expect(progressBarFill).toBeInTheDocument();
  });

  it('displays warning message when approaching limit', () => {
    render(<UsageProgressBar label="Transações" current={85} limit={100} />);

    expect(screen.getByText(/próximo do limite/i)).toBeInTheDocument();
  });

  it('displays exceeded message when limit reached', () => {
    render(<UsageProgressBar label="Transações" current={100} limit={100} />);

    expect(screen.getByText(/limite atingido/i)).toBeInTheDocument();
  });

  it('handles unlimited limit (-1) correctly', () => {
    render(<UsageProgressBar label="Transações" current={1000} limit={-1} />);

    expect(screen.getByText('Transações')).toBeInTheDocument();
    expect(screen.getByText('1000 / Ilimitado')).toBeInTheDocument();
  });

  it('handles zero limit gracefully', () => {
    render(<UsageProgressBar label="Transações" current={0} limit={0} />);

    expect(screen.getByText('0 / 0')).toBeInTheDocument();
  });

  it('shows 100% when current exceeds limit', () => {
    const { container } = render(<UsageProgressBar label="Transações" current={120} limit={100} />);

    const progressBar = container.querySelector('[role="progressbar"]');
    expect(progressBar).toHaveAttribute('aria-valuenow', '100');
  });
});
