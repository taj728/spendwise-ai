import type { Request, Response } from "express";
import mongoose from "mongoose";
import Category from "../models/Category.js";

const createCategory = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { name, type } = req.body;

    if (typeof name !== "string" || !name.trim() || typeof type !== "string") {
      return res.status(400).json({
        message: "Valid name and type are required",
      });
    }

    if (type !== "income" && type !== "expense") {
      return res.status(400).json({
        message: "Invalid category type",
      });
    }

    const categories = await Category.find({ user: userId });

    let isDuplicate = false;

    categories.forEach((category) => {
      if (category.name.toLowerCase() === name.trim().toLowerCase()) {
        isDuplicate = true;
      }
    });

    if (isDuplicate) {
      return res.status(409).json({
        message: "Category already exists",
      });
    }

    const category = await Category.insertOne({
      user: userId,
      name: name.trim(),
      type,
    });

    return res.status(201).json({
      message: "Category created successfully",
      category,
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

const getAllCategories = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const categories = await Category.find({ user: userId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      message: "Categories fetched successfully",
      count: categories.length,
      categories,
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

const updateCategory = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const id = req.params.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const { name, type } = req.body;

    const category = await Category.findOne({
      _id: id,
      user: userId,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Valid category name is required",
        });
      }

      category.name = name.trim();
    }

    if (type !== undefined) {
      if (type !== "income" && type !== "expense") {
        return res.status(400).json({
          message: "Invalid category type",
        });
      }

      category.type = type;
    }

    await category.save();

    return res.status(200).json({
      message: "Category updated successfully",
      category,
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

const deleteCategory = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const id = req.params.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category = await Category.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    return res.status(200).json({
      message: "Category deleted successfully",
      category,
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

export { createCategory, getAllCategories, updateCategory, deleteCategory };
