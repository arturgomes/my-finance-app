/**
 * Formats price from cents to BRL currency string
 * @example formatPrice(2990) => "R$ 29,90"
 */
export const formatPrice = (cents: number): string => {
  const reais = cents / 100;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(reais);
};

/**
 * Calculates savings percentage between monthly and yearly pricing
 * @example calculateSavings(2990, 29900) => 16
 */
export const calculateSavings = (monthly: number, yearly: number): number => {
  if (monthly === 0 && yearly === 0) {
    return 0;
  }

  const monthlyTotal = monthly * 12;
  const savings = ((monthlyTotal - yearly) / monthlyTotal) * 100;
  return Math.round(savings);
};

/**
 * Determines if upgrade button should be shown
 */
export const canUpgradeTo = (currentKey: string, targetKey: string): boolean => {
  const order: Record<string, number> = {
    free: 1,
    pro: 2,
    business: 3,
    enterprise: 4,
  };

  return order[targetKey] > order[currentKey];
};
