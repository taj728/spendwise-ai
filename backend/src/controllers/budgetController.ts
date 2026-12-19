import type { Request, Response } from "express";
import mongoose from "mongoose";
import Budget from "../models/Budget.js";
import Category from "../models/Category.js";

// Create Budget
const createBudget = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { category, amount, month, year } = req.body;

    if (!category || amount === undefined || !month || !year) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    if (typeof amount !== "number" || amount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    if (
      typeof month !== "number" ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12
    ) {
      return res.status(400).json({ message: "Invalid month" });
    }

    if (typeof year !== "number" || !Number.isInteger(year) || year < 2000) {
      return res.status(400).json({ message: "Invalid year" });
    }

    // Check whether the category belongs to this user
    const existingCategory = await Category.findOne({
      _id: category,
      user: userId,
    });

    if (!existingCategory) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (existingCategory.type !== "expense") {
      return res.status(400).json({
        message: "Budget can only be created for expense categories",
      });
    }

    // Check for an existing budget for this category and month
    const existingBudget = await Budget.findOne({
      user: userId,
      category,
      month,
      year,
    });

    if (existingBudget) {
      return res.status(409).json({
        message: "Budget already exists for this category and month",
      });
    }

    const budget = await Budget.create({
      user: userId,
      category,
      amount,
      month,
      year,
    });

    return res.status(201).json({
      message: "Budget created successfully",
      budget,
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

// Get All Budgets
const getAllBudgets = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const budgets = await Budget.find({ user: userId })
      .populate("category", "name type")
      .sort({ year: -1, month: -1 });

    return res.status(200).json({
      message: "Budgets fetched successfully",
      count: budgets.length,
      budgets,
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

// Update Budget
const updateBudget = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid budget ID" });
    }

    const budget = await Budget.findOne({
      _id: id,
      user: userId,
    });

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    const { category, amount, month, year } = req.body;

    if (
      category === undefined &&
      amount === undefined &&
      month === undefined &&
      year === undefined
    ) {
      return res.status(400).json({
        message: "At least one field is required",
      });
    }

    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({ message: "Invalid category ID" });
      }

      const existingCategory = await Category.findOne({
        _id: category,
        user: userId,
      });

      if (!existingCategory) {
        return res.status(404).json({ message: "Category not found" });
      }

      if (existingCategory.type !== "expense") {
        return res.status(400).json({
          message: "Budget can only be created for expense categories",
        });
      }

      budget.category = category;
    }

    if (amount !== undefined) {
      if (typeof amount !== "number" || amount <= 0) {
        return res.status(400).json({
          message: "Amount must be greater than 0",
        });
      }

      budget.amount = amount;
    }

    if (month !== undefined) {
      if (
        typeof month !== "number" ||
        !Number.isInteger(month) ||
        month < 1 ||
        month > 12
      ) {
        return res.status(400).json({ message: "Invalid month" });
      }

      budget.month = month;
    }

    if (year !== undefined) {
      if (typeof year !== "number" || !Number.isInteger(year) || year < 2000) {
        return res.status(400).json({ message: "Invalid year" });
      }

      budget.year = year;
    }

    // Prevent duplicate budgets after updating
    const existingBudget = await Budget.findOne({
      _id: { $ne: id },
      user: userId,
      category: budget.category,
      month: budget.month,
      year: budget.year,
    });

    if (existingBudget) {
      return res.status(409).json({
        message: "Budget already exists for this category and month",
      });
    }

    await budget.save();

    return res.status(200).json({
      message: "Budget updated successfully",
      budget,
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

export { createBudget, getAllBudgets, updateBudget };
