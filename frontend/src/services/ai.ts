import apiRequest from "./api";

// AI Chat
interface AIChatResponse {
  message: string;
  reply: string;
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

// Get AI insights
const getAIInsights = async (): Promise<AIInsightsResponse> => {
  return await apiRequest("/ai/insights");
};

// Get AI recommendations
const getAIRecommendations = async (): Promise<AIRecommendationsResponse> => {
  return await apiRequest("/ai/recommendations");
};

export { sendAIMessage, getAIInsights, getAIRecommendations };

export type { AIChatResponse, AIInsightsResponse, AIRecommendationsResponse };
