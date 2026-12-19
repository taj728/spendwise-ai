import type { Request, Response } from "express";
import Transaction from "../models/Transaction.js";

interface MonthlyAnalyticsInterface {
  month: string;
  year: number;
  income: number;
  expenses: number;
}

interface CategoryAnalyticsInterface {
  category: string;
  totalExpenses: number;
}
const getDashboard = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const transactions = await Transaction.find({ user: userId })
      .populate("category", "name type")
      .sort({ date: -1 });

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach((transaction) => {
      if (transaction.type === "income") {
        totalIncome += transaction.amount;
      } else {
        totalExpenses += transaction.amount;
      }
    });

    const balance = totalIncome - totalExpenses;

    const recentTransactions = transactions.slice(0, 5);

    return res.status(200).json({
      message: "Dashboard fetched successfully",
      totalIncome,
      totalExpenses,
      balance,
      totalTransactions: transactions.length,
      recentTransactions,
    });
  } catch (err) {
    if (err instanceof Error) {
      console.error(err.message);
    }

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const getMonthlyAnalytics = async (req: Request, res: Response) => {
  try {
    // Extrac data
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    // Find all the transactions
    const transactions = await Transaction.find({ user: userId });
    // Declaring Montly Anaylytics varibles
    const monthlyAnalytics: MonthlyAnalyticsInterface[] = [];

    transactions.forEach((transaction) => {
      // Get the month and year of the transaction
      const date = new Date(transaction.date);
      const month = date.toLocaleString("en-US", { month: "long" });
      const year = date.getFullYear();

      // Check whether this month and year already exist in monthlyAnalytics
      const existingMonth = monthlyAnalytics.find(
        (item) => item.month === month && item.year === year,
      );

      if (existingMonth) {
        // If the month exists, add the transaction amount to the respective total
        if (transaction.type === "income") {
          existingMonth.income += transaction.amount;
        } else {
          existingMonth.expenses += transaction.amount;
        }
      } else {
        // If the month doesn't exist, create a new monthly record
        monthlyAnalytics.push({
          month,
          year,
          income: transaction.type === "income" ? transaction.amount : 0,
          expenses: transaction.type === "expense" ? transaction.amount : 0,
        });
      }
    });

    return res.status(200).json({
      message: "Monthly analytics fetched successfully",
      monthlyAnalytics,
    });
  } catch (err) {
    if (err instanceof Error) {
      console.log(err.message);
    }
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const getCategoryAnalytics = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    // Finding only expense Transaction
    const transactions = await Transaction.find({
      user: userId,
      type: "expense",
    }).populate("category", "name");

    const categoryAnalytics: CategoryAnalyticsInterface[] = [];
    transactions.forEach((transaction) => {
      // Get category name from populated category
      const categoryName = (transaction.category as any)?.name;

      // Check whether this category already exists
      const existingCategory = categoryAnalytics.find(
        (item) => item.category === categoryName,
      );

      if (existingCategory) {
        // Add amount to existing category total
        existingCategory.totalExpenses += transaction.amount;
      } else {
        // Create a new category record
        categoryAnalytics.push({
          category: categoryName,
          totalExpenses: transaction.amount,
        });
      }
    });
    return res.status(200).json({
      message: "Category analytics fetched successfully",
      categoryAnalytics,
    });
  } catch (err) {
    if (err instanceof Error) {
      console.log(err.message);
    }
    return res.status(500).json({
      message: "Internal Server Errro",
    });
  }
};
export { getDashboard, getMonthlyAnalytics, getCategoryAnalytics };
