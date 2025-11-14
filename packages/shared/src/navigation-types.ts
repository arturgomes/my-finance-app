export type Breadcrumb = {
  label: string;
  path: string;
};

export type NavigationItem = {
  key: string;
  path: string;
  label: string;
  icon: string;
  breadcrumbs: Breadcrumb[];
  parent?: string;
};

export type PlanLimits = {
  maxTransactions: number;
  maxAccounts: number;
  maxCreditCards: number;
  maxLoans: number;
  maxBoletos: number;
  maxInvestments: number;
  maxCategories: number;
  maxBudgets: number;
  maxGoals: number;
  dataRetentionMonths: number;
};

export type PlanUsage = {
  transactions: number;
  accounts: number;
  creditCards: number;
  loans: number;
  boletos: number;
  investments: number;
  categories: number;
  budgets: number;
  goals: number;
};

export type Plan = {
  key: string;
  name: string;
  limits: PlanLimits;
  usage: PlanUsage;
};

export type NavigationData = {
  items: NavigationItem[];
  plan: Plan;
};

export type LimitCheckResult = {
  canAdd: boolean;
  message?: string;
};

export type PlanKey = 'free' | 'pro' | 'business' | 'enterprise';
