import { Tabs } from '@my-billings/ui';
import { getCurrentMonth, getLastNMonths } from '@/utils/date';

type MonthTabsProps = {
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  monthCount?: number;
  children: React.ReactNode;
};

export const MonthTabs = ({
  selectedMonth,
  onMonthChange,
  monthCount = 6,
  children,
}: MonthTabsProps) => {
  const months = getLastNMonths(monthCount, new Date());
  const currentMonth = getCurrentMonth();

  const handleValueChange = (details: { value: string }) => {
    onMonthChange(details.value);
  };

  return (
    <Tabs value={selectedMonth} onValueChange={handleValueChange}>
      <Tabs.List>
        {months.map((month) => (
          <Tabs.Trigger key={month.value} value={month.value}>
            {month.label}
            {month.value === currentMonth && (
              <span className="ml-1 text-xs text-blue-600">(atual)</span>
            )}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {months.map((month) => (
        <Tabs.Content key={month.value} value={month.value}>
          {children}
        </Tabs.Content>
      ))}
    </Tabs>
  );
};
