import { Router } from "express";
import verifyToken from "../middleware/authMiddleware.js";

import {
  getDashboard,
  getMonthlyAnalytics,
  getCategoryAnalytics,
} from "../controllers/dashboardController.js";

const dashboardRouter = Router();

// Apply authentication to all routes
dashboardRouter.use(verifyToken);

// Dashboard
dashboardRouter.get("/", getDashboard);

// Monthly analytics
dashboardRouter.get("/analytics/monthly", getMonthlyAnalytics);

// Category analytics
dashboardRouter.get("/analytics/category", getCategoryAnalytics);

export default dashboardRouter;
