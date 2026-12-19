interface CategoryInfo {
  _id: string;
  name: string;
  type: "income" | "expense";
}

interface TransactionI {
  _id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: CategoryInfo;
  date: string;
  description?: string;
}

export type { TransactionI, CategoryInfo };
