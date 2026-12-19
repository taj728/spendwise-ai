import { Router } from "express";
import verifyToken from "../middleware/authMiddleware.js";

import {
  createCategory,
  getAllCategories,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

const categoriesRouter = Router();

categoriesRouter.use(verifyToken);

// Create category
categoriesRouter.post("/", createCategory);

// Get all categories
categoriesRouter.get("/", getAllCategories);

// Update category
categoriesRouter.put("/:id", updateCategory);

// Delete category
categoriesRouter.delete("/:id", deleteCategory);

export default categoriesRouter;
