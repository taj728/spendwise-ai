import type { TransactionI } from "./transaction";

interface DashboardI {
  message: string;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  totalTransactions: number;
  recentTransactions: TransactionI[];
}
interface MonthlyAnalyticsI {
  month: string;
  year: number;
  income: number;
  expenses: number;
}

interface MonthlyAnalyticsResponseI {
  monthlyAnalytics: MonthlyAnalyticsI[];
}
interface CategoryAnalyticsI {
  categoryName: string;
  totalExpenses: number;
}

interface CategoryAnalyticsResponseI {
  categoryAnalytics: CategoryAnalyticsI[];
}

export type {
  DashboardI,
  MonthlyAnalyticsI,
  MonthlyAnalyticsResponseI,
  CategoryAnalyticsI,
  CategoryAnalyticsResponseI,
};
