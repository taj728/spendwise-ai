import type { Request, Response } from "express";
import mongoose from "mongoose";
import Goal from "../models/Goal.js";

// Create Goal
const createGoal = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { title, targetAmount, deadline } = req.body;

    if (!title || targetAmount === undefined || !deadline) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (isNaN(Date.parse(deadline))) {
      return res.status(400).json({
        message: "Invalid deadline",
      });
    }

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Invalid goal title" });
    }

    if (typeof targetAmount !== "number" || targetAmount <= 0) {
      return res.status(400).json({
        message: "Target amount must be greater than 0",
      });
    }

    const goal = await Goal.insertOne({
      user: userId,
      title: title.trim(),
      targetAmount,
      deadline,
    });

    return res.status(201).json({
      message: "Goal created successfully",
      goal,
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

// Get All Goals
const getAllGoals = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const goals = await Goal.find({ user: userId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      message: "Goals fetched successfully",
      count: goals.length,
      goals,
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

// Update Goal
const updateGoal = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid goal ID" });
    }

    const goal = await Goal.findOne({
      _id: id,
      user: userId,
    });

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const { title, targetAmount, currentAmount, deadline, status } = req.body;

    if (
      title === undefined &&
      targetAmount === undefined &&
      currentAmount === undefined &&
      deadline === undefined &&
      status === undefined
    ) {
      return res.status(400).json({
        message: "At least one field is required",
      });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ message: "Invalid goal title" });
      }

      goal.title = title.trim();
    }

    if (targetAmount !== undefined) {
      if (typeof targetAmount !== "number" || targetAmount <= 0) {
        return res.status(400).json({
          message: "Target amount must be greater than 0",
        });
      }

      goal.targetAmount = targetAmount;
    }

    if (currentAmount !== undefined) {
      if (typeof currentAmount !== "number" || currentAmount < 0) {
        return res.status(400).json({
          message: "Current amount cannot be negative",
        });
      }

      goal.currentAmount = currentAmount;
    }

    if (deadline !== undefined) {
      if (isNaN(Date.parse(deadline))) {
        return res.status(400).json({
          message: "Invalid deadline",
        });
      }

      goal.deadline = new Date(deadline);
    }

    if (status !== undefined) {
      if (status !== "active" && status !== "completed") {
        return res.status(400).json({
          message: "Invalid goal status",
        });
      }

      goal.status = status;
    }

    if (goal.currentAmount >= goal.targetAmount) {
      goal.status = "completed";
    } else if (goal.status === "completed") {
      goal.status = "active";
    }

    await goal.save();

    return res.status(200).json({
      message: "Goal updated successfully",
      goal,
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

export { createGoal, getAllGoals, updateGoal };
