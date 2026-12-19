import type { Request, Response } from "express";
import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";

const createTransaction = async (req: Request, res: Response) => {
  try {
    // Extract data from request
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const { title, amount, type, category, date, description } = req.body;

    // Check whether category exists and belongs to the user
    const existingCategory = await Category.findOne({
      _id: category,
      user: userId,
      type,
    });

    if (!existingCategory) {
      return res.status(404).json({
        message: "Category not found or does not match transaction type",
      });
    }

    // Check available balance for expenses
    if (type === "expense") {
      const transactions = await Transaction.find({
        user: userId,
      });

      let totalIncome = 0;
      let totalExpenses = 0;

      transactions.forEach((transaction) => {
        if (transaction.type === "income") {
          totalIncome += transaction.amount;
        } else {
          totalExpenses += transaction.amount;
        }
      });

      const availableBalance = totalIncome - totalExpenses;

      if (amount > availableBalance) {
        return res.status(400).json({
          message: "Insufficient balance",
          availableBalance,
        });
      }
    }

    // Create transaction
    const transaction = await Transaction.insertOne({
      user: userId,
      title: title.trim(),
      amount,
      type,
      category,
      date,
      description,
    });

    return res.status(201).json({
      message: "Transaction created successfully",
      transaction,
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

const getAllTransactions = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { keyword, type, category } = req.query;

    const filter: any = { user: userId };

    if (typeof type === "string" && type !== "all") {
      filter.type = type;
    }

    if (typeof category === "string" && category !== "all") {
      filter.category = category;
    }

    const transactions = await Transaction.find(filter)
      .populate("category", "name type")
      .sort({ date: -1 });

    // Perform case-insensitive partial title search
    const searchKeyword =
      typeof keyword === "string" ? keyword.trim().toLowerCase() : "";

    const filteredTransactions =
      searchKeyword ?
        transactions.filter((transaction) =>
          transaction.title.toLowerCase().includes(searchKeyword),
        )
      : transactions;

    return res.status(200).json({
      message: "Transactions fetched successfully",
      count: filteredTransactions.length,
      transactions: filteredTransactions,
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

const getTransactionById = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (typeof id != "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid transaction ID" });
    }

    const transaction = await Transaction.findOne({
      _id: id,
      user: userId,
    }).populate("category", "name type");

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({
      message: "Transaction fetched successfully",
      transaction,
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
const updateTransaction = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const id = req.params.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const { title, amount, type, category, date, description } = req.body;

    const transaction = await Transaction.findOne({
      _id: id,
      user: userId,
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Valid title is required",
        });
      }
      transaction.title = title.trim();
    }

    if (amount !== undefined) {
      if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        return res.status(400).json({
          message: "Amount must be a positive number",
        });
      }
      transaction.amount = amount;
    }

    if (type !== undefined) {
      if (!["income", "expense"].includes(type)) {
        return res.status(400).json({
          message: "Invalid transaction type",
        });
      }
      transaction.type = type;
    }

    if (category !== undefined) {
      if (
        typeof category !== "string" ||
        !mongoose.Types.ObjectId.isValid(category)
      ) {
        return res.status(400).json({
          message: "Invalid category ID",
        });
      }
      transaction.category = new mongoose.Types.ObjectId(category);
    }

    if (date !== undefined) {
      if (isNaN(Date.parse(date))) {
        return res.status(400).json({
          message: "Invalid date",
        });
      }
      transaction.date = new Date(date);
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          message: "Description must be a string",
        });
      }
      transaction.description = description;
    }

    await transaction.save();

    return res.status(200).json({
      message: "Transaction updated successfully",
      transaction,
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
const deleteTransaction = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const id = req.params.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: userId,
    });
    console.log(transaction);

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    return res.status(200).json({
      message: "Transaction deleted successfully",
      transaction,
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
const getTransactionSummary = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const transactions = await Transaction.find({ user: userId });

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
      message: "Transaction summary fetched successfully",
      totalIncome,
      totalExpenses,
      balance,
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

export {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary,
};
