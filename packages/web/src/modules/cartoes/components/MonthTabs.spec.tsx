import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import * as dateUtils from '@/utils/date';
import { MonthTabs } from './MonthTabs';

vi.mock('../../../utils/date');

vi.mock('@my-billings/ui', () => {
  const TabsList = ({ children }: any) => <div role="tablist">{children}</div>;
  const TabsTrigger = ({ children, value, ...props }: any) => (
    <button role="tab" data-value={value} {...props}>
      {children}
    </button>
  );
  const TabsContent = ({ children, value }: any) => (
    <div role="tabpanel" data-value={value}>
      {children}
    </div>
  );
  const TabsRoot = ({ children, onValueChange, ...props }: any) => (
    <div data-testid="tabs-root" {...props}>
      {children}
    </div>
  );

  const Tabs = Object.assign(TabsRoot, {
    List: TabsList,
    Trigger: TabsTrigger,
    Content: TabsContent,
  });

  return { Tabs };
});

describe('MonthTabs', () => {
  const SELECTED_MONTH = '2025-01';
  const CURRENT_MONTH = '2025-01';
  const mockOnMonthChange = vi.fn();

  const mockMonths = [
    { value: '2025-01', label: 'jan/2025', year: 2025, month: 1 },
    { value: '2024-12', label: 'dez/2024', year: 2024, month: 12 },
    { value: '2024-11', label: 'nov/2024', year: 2024, month: 11 },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(dateUtils.getLastNMonths).mockReturnValue(mockMonths);
    vi.mocked(dateUtils.getCurrentMonth).mockReturnValue(CURRENT_MONTH);
  });

  it('renders month tabs correctly', () => {
    render(
      <MonthTabs selectedMonth={SELECTED_MONTH} onMonthChange={mockOnMonthChange}>
        <div>Content</div>
      </MonthTabs>
    );

    expect(screen.getByRole('tab', { name: /jan\/2025/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /dez\/2024/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /nov\/2024/ })).toBeInTheDocument();
  });

  it('marks current month with (atual) label', () => {
    render(
      <MonthTabs selectedMonth={SELECTED_MONTH} onMonthChange={mockOnMonthChange}>
        <div>Content</div>
      </MonthTabs>
    );

    expect(screen.getByText('(atual)')).toBeInTheDocument();
  });

  it('uses default monthCount of 6 when not provided', () => {
    const DEFAULT_MONTH_COUNT = 6;

    render(
      <MonthTabs selectedMonth={SELECTED_MONTH} onMonthChange={mockOnMonthChange}>
        <div>Content</div>
      </MonthTabs>
    );

    expect(dateUtils.getLastNMonths).toHaveBeenCalledWith(DEFAULT_MONTH_COUNT, expect.any(Date));
  });

  it('uses custom monthCount when provided', () => {
    const CUSTOM_MONTH_COUNT = 3;

    render(
      <MonthTabs
        selectedMonth={SELECTED_MONTH}
        onMonthChange={mockOnMonthChange}
        monthCount={CUSTOM_MONTH_COUNT}
      >
        <div>Content</div>
      </MonthTabs>
    );

    expect(dateUtils.getLastNMonths).toHaveBeenCalledWith(CUSTOM_MONTH_COUNT, expect.any(Date));
  });

  it('renders children inside tab content', () => {
    const CHILD_TEXT = 'Test Content';

    render(
      <MonthTabs selectedMonth={SELECTED_MONTH} onMonthChange={mockOnMonthChange}>
        <div>{CHILD_TEXT}</div>
      </MonthTabs>
    );

    expect(screen.getAllByText(CHILD_TEXT).length).toBeGreaterThan(0);
  });

  it('renders content for each month tab', () => {
    const EXPECTED_TABS = 3;

    render(
      <MonthTabs selectedMonth={SELECTED_MONTH} onMonthChange={mockOnMonthChange}>
        <div>Content</div>
      </MonthTabs>
    );

    const tabPanels = screen.getAllByRole('tabpanel');
    expect(tabPanels).toHaveLength(EXPECTED_TABS);
  });

  it('renders tab panels with correct data attributes', () => {
    render(
      <MonthTabs selectedMonth={SELECTED_MONTH} onMonthChange={mockOnMonthChange}>
        <div>Month Content</div>
      </MonthTabs>
    );

    const tabPanels = screen.getAllByRole('tabpanel');
    expect(tabPanels[0]).toHaveAttribute('data-value', '2025-01');
    expect(tabPanels[1]).toHaveAttribute('data-value', '2024-12');
    expect(tabPanels[2]).toHaveAttribute('data-value', '2024-11');
  });
});
