import { Router } from "express";
import verifyToken from "../middleware/authMiddleware.js";
import {
  getMonthlyReport,
  getCustomReport,
} from "../controllers/reportController.js";

const reportRouter = Router();

reportRouter.use(verifyToken);

reportRouter.get("/monthly", getMonthlyReport);

reportRouter.get("/custom", getCustomReport);

export default reportRouter;
