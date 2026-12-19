import { Router } from "express";
import verifyToken from "../middleware/authMiddleware.js";
import {
  createBudget,
  getAllBudgets,
  updateBudget,
} from "../controllers/budgetController.js";

const budgetRouter = Router();

budgetRouter.use(verifyToken);

budgetRouter.post("/", createBudget);
budgetRouter.get("/", getAllBudgets);
budgetRouter.put("/:id", updateBudget);

export default budgetRouter;
