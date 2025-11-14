import { format, isValid, parse, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type MonthInfo = {
  value: string;
  label: string;
  year: number;
  month: number;
};

export function getLastNMonths(n: number, referenceDate = new Date()): MonthInfo[] {
  const months: MonthInfo[] = [];
  let current = referenceDate;

  for (let i = 0; i < n; i++) {
    const year = current.getFullYear();
    const month = current.getMonth() + 1;
    const value = format(current, 'yyyy-MM');

    months.push({
      value,
      label: formatMonth(value),
      year,
      month,
    });

    current = subMonths(current, 1);
  }

  return months;
}

export function formatMonth(monthString: string): string {
  const parsedDate = parse(monthString, 'yyyy-MM', new Date());

  if (!isValid(parsedDate)) {
    return monthString;
  }

  return format(parsedDate, 'MMM/yyyy', { locale: ptBR });
}

export function getCurrentMonth(): string {
  return format(new Date(), 'yyyy-MM');
}

export function isValidMonthFormat(monthString: string): boolean {
  return /^\d{4}-\d{2}$/.test(monthString);
}
