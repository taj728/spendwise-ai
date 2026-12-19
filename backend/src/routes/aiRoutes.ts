import { Router } from "express";
import {
  sendAIMessage,
  getAIInsights,
  getAIRecommendations,
  getChatHistory,
} from "../controllers/aiController.js";
import verifyToken from "../middleware/authMiddleware.js";

const aiRouter = Router();

aiRouter.post("/chat", verifyToken, sendAIMessage);
aiRouter.get("/chat", verifyToken, getChatHistory);

aiRouter.get("/insights", verifyToken, getAIInsights);

aiRouter.get("/recommendations", verifyToken, getAIRecommendations);
export default aiRouter;
