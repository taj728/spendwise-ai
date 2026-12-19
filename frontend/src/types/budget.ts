import type { CategoryI } from "./category";

interface BudgetI {
  _id: string;
  category: CategoryI;
  amount: number;
  month: number;
  year: number;
}

export type { BudgetI };
