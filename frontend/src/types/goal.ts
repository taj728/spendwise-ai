interface GoalI {
  _id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  status: "active" | "completed";
}

export type { GoalI };
