import apiRequest from "./api";
import type { ChatMessageI } from "../types/chat";

// AI Chat
interface AIChatResponse {
  message: string;
  reply: string;
}

interface AIChatHistoryResponse {
  message: string;
  messages: ChatMessageI[];
}

// AI Insights
interface AIInsightsResponse {
  message: string;
  insights: string;
}

// AI Recommendations
interface AIRecommendationsResponse {
  message: string;
  recommendations: string;
}

// Send message to AI
const sendAIMessage = async (message: string): Promise<AIChatResponse> => {
  return await apiRequest("/ai/chat", "POST", { message });
};

// Get AI chat history
const getAIChatHistory = async (): Promise<AIChatHistoryResponse> => {
  return await apiRequest("/ai/chat");
};

// Get AI insights
const getAIInsights = async (): Promise<AIInsightsResponse> => {
  return await apiRequest("/ai/insights");
};

// Get AI recommendations
const getAIRecommendations = async (): Promise<AIRecommendationsResponse> => {
  return await apiRequest("/ai/recommendations");
};

export { sendAIMessage, getAIChatHistory, getAIInsights, getAIRecommendations };

export type {
  AIChatResponse,
  AIChatHistoryResponse,
  AIInsightsResponse,
  AIRecommendationsResponse,
};
