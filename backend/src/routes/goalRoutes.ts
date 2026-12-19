import { Router } from "express";
import verifyToken from "../middleware/authMiddleware.js";
import {
  createGoal,
  getAllGoals,
  updateGoal,
} from "../controllers/goalController.js";

const goalRouter = Router();

goalRouter.use(verifyToken);

goalRouter.post("/", createGoal);
goalRouter.get("/", getAllGoals);
goalRouter.put("/:id", updateGoal);

export default goalRouter;
