import type { Request, Response } from "express";
import Transaction from "../models/Transaction.js";

const getMonthlyReport = async (req: Request, res: Response) => {
  try {
    // Extracting user Id
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Extracting month and year
    const { month, year } = req.query;

    // Check whether month and year are provided
    if (month === undefined || year === undefined) {
      return res.status(400).json({
        message: "Month and year are required",
      });
    }

    const monthNumber = Number(month);
    const yearNumber = Number(year);

    // Validate month
    if (!Number.isInteger(monthNumber) || monthNumber < 1 || monthNumber > 12) {
      return res.status(400).json({
        message: "Invalid month",
      });
    }

    // Validate year
    if (!Number.isInteger(yearNumber) || yearNumber < 1) {
      return res.status(400).json({
        message: "Invalid year",
      });
    }

    // Get the start and end dates of the selected month
    const startDate = new Date(yearNumber, monthNumber - 1, 1);
    const endDate = new Date(yearNumber, monthNumber, 1);

    // Find transactions within the selected month
    const transactions = await Transaction.find({
      user: userId,
      date: {
        $gte: startDate,
        $lt: endDate,
      },
    }).populate("category", "name type");

    // Calculate income and expenses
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

    return res.status(200).json({
      message: "Monthly report generated successfully",
      report: {
        month: monthNumber,
        year: yearNumber,
        totalIncome,
        totalExpenses,
        balance,
        totalTransactions: transactions.length,
        transactions,
      },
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

const getCustomReport = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Extract start and end dates
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        message: "Start date and end date are required",
      });
    }

    if (
      typeof startDate !== "string" ||
      typeof endDate !== "string" ||
      isNaN(Date.parse(startDate)) ||
      isNaN(Date.parse(endDate))
    ) {
      return res.status(400).json({
        message: "Invalid date format",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      return res.status(400).json({
        message: "Start date cannot be after end date",
      });
    }

    // Find transactions within the selected date range
    const transactions = await Transaction.find({
      user: userId,
      date: {
        $gte: start,
        $lt: new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1),
      },
    }).populate("category", "name type");

    // Calculate income and expenses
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

    return res.status(200).json({
      message: "Custom report generated successfully",
      report: {
        startDate,
        endDate,
        totalIncome,
        totalExpenses,
        balance,
        totalTransactions: transactions.length,
        transactions,
      },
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

export { getMonthlyReport, getCustomReport };
