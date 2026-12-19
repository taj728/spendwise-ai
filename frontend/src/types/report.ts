import type { TransactionI } from "./transaction";

interface ReportDataI {
  month?: number;
  year?: number;
  startDate?: string;
  endDate?: string;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  totalTransactions: number;
  transactions: TransactionI[];
}

export type { ReportDataI };
