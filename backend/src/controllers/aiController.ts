import type { Request, Response } from "express";

import Chat from "../models/Chat.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import Goal from "../models/Goal.js";

import { generateAIResponse } from "../services/geminiService.js";

const sendAIMessage = async (req: Request, res: Response) => {
  try {
    // Get authenticated user
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        message: "Message is required",
      });
    }

    // Find the user's existing chat
    let chat = await Chat.findOne({
      user: userId,
    });

    // Get current month date range
    const currentDate = new Date();

    const month = currentDate.getMonth() + 1;
    const year = currentDate.getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    // Fetch current month's transactions
    const transactions = await Transaction.find({
      user: userId,
      date: {
        $gte: startDate,
        $lt: endDate,
      },
    })
      .populate("category", "name type")
      .sort({ date: -1 });

    // Calculate income and expenses
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach((transaction) => {
      if (transaction.type === "income") {
        totalIncome += transaction.amount;
      } else {
        totalExpenses += transaction.amount;
      }
    });

    // Fetch current month's budgets
    const budgets = await Budget.find({
      user: userId,
      month,
      year,
    }).populate("category", "name type");

    // Fetch active savings goals
    const goals = await Goal.find({
      user: userId,
      status: "active",
    });

    // Prepare financial context
    const financialContext = {
      month,
      year,
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,

      transactions: transactions.map((transaction) => {
        const category = transaction.category as any;

        return {
          title: transaction.title,
          amount: transaction.amount,
          type: transaction.type,
          category: category.name,
          date: transaction.date,
        };
      }),

      budgets: budgets.map((budget) => {
        const category = budget.category as any;

        return {
          category: category?.name || "Unknown",
          limit: budget.amount,
        };
      }),

      goals: goals.map((goal) => ({
        title: goal.title,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        deadline: goal.deadline,
      })),
    };

    // Generate Gemini response
    const { reply, interactionId } = await generateAIResponse(
      message.trim(),
      financialContext,
      chat?.geminiInteractionId || undefined,
    );

    if (!reply) {
      return res.status(500).json({
        message: "AI could not generate a response",
      });
    }

    // Create chat if it doesn't exist
    if (!chat) {
      chat = await Chat.create({
        user: userId,
        title: "SpendWise AI",
        messages: [],
        geminiInteractionId: null,
      });
    }

    // Save user and AI messages
    chat.messages.push(
      {
        role: "user",
        content: message.trim(),
        createdAt: new Date(),
      },
      {
        role: "assistant",
        content: reply,
        createdAt: new Date(),
      },
    );

    // Update latest Gemini interaction ID
    chat.geminiInteractionId = interactionId;

    await chat.save();

    return res.status(200).json({
      message: "AI response generated successfully",
      reply,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message: "Something went wrong while generating AI response",
    });
  }
};

const getChatHistory = async (req: Request, res: Response) => {
  try {
    // Get authenticated user
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Find user's chat
    const chat = await Chat.findOne({
      user: userId,
    });

    // Return chat messages
    return res.status(200).json({
      message: "Chat history fetched successfully",
      messages: chat ? chat.messages : [],
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message: "Failed to fetch chat history",
    });
  }
};

const getAIInsights = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Get current month and year
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    // Fetch current month's transactions
    const transactions = await Transaction.find({
      user: userId,
      date: {
        $gte: startDate,
        $lt: endDate,
      },
    }).populate("category", "name type");

    // Calculate income and expenses
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach((transaction) => {
      if (transaction.type === "income") {
        totalIncome += transaction.amount;
      } else {
        totalExpenses += transaction.amount;
      }
    });

    // Calculate category-wise expenses
    const categoryExpenses: {
      category: string;
      amount: number;
    }[] = [];

    transactions.forEach((transaction) => {
      if (transaction.type === "expense") {
        const category = transaction.category as any;
        const categoryName = category?.name || "Unknown";

        const existingCategory = categoryExpenses.find(
          (item) => item.category === categoryName,
        );

        if (existingCategory) {
          existingCategory.amount += transaction.amount;
        } else {
          categoryExpenses.push({
            category: categoryName,
            amount: transaction.amount,
          });
        }
      }
    });

    // Prepare financial context
    const financialContext = {
      month,
      year,
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      categoryExpenses,
    };

    // Generate insights using Gemini
    const { reply } = await generateAIResponse(
      "Analyze my financial data and provide important insights about my spending habits, income, expenses, and savings for this month.",
      financialContext,
    );

    return res.status(200).json({
      message: "AI insights generated successfully",
      insights: reply,
    });
  } catch (error) {
    console.log("AI Insights Error:", error);

    return res.status(500).json({
      message: "Failed to generate AI insights",
    });
  }
};

const getAIRecommendations = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Get current month and year
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    // Fetch current month's transactions
    const transactions = await Transaction.find({
      user: userId,
      date: {
        $gte: startDate,
        $lt: endDate,
      },
    }).populate("category", "name type");

    // Calculate income and expenses
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach((transaction) => {
      if (transaction.type === "income") {
        totalIncome += transaction.amount;
      } else {
        totalExpenses += transaction.amount;
      }
    });

    // Calculate category-wise expenses
    const categoryExpenses: {
      category: string;
      amount: number;
    }[] = [];

    transactions.forEach((transaction) => {
      if (transaction.type === "expense") {
        const category = transaction.category as any;
        const categoryName = category?.name || "Unknown";

        const existingCategory = categoryExpenses.find(
          (item) => item.category === categoryName,
        );

        if (existingCategory) {
          existingCategory.amount += transaction.amount;
        } else {
          categoryExpenses.push({
            category: categoryName,
            amount: transaction.amount,
          });
        }
      }
    });

    // Fetch current month's budgets
    const budgets = await Budget.find({
      user: userId,
      month,
      year,
    }).populate("category", "name");

    // Fetch active savings goals
    const goals = await Goal.find({
      user: userId,
      status: "active",
    });

    // Prepare financial context
    const financialContext = {
      month,
      year,
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      categoryExpenses,
      budgets: budgets.map((budget) => {
        const category = budget.category as any;

        return {
          category: category?.name || "Unknown",
          limit: budget.amount,
        };
      }),
      goals: goals.map((goal) => ({
        title: goal.title,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        deadline: goal.deadline,
      })),
    };

    // Generate recommendations using Gemini
    const { reply } = await generateAIResponse(
      "Analyze my financial data and provide practical personalized recommendations to reduce expenses, manage budgets, and achieve my savings goals.",
      financialContext,
    );

    return res.status(200).json({
      message: "AI recommendations generated successfully",
      recommendations: reply,
    });
  } catch (error) {
    console.log("AI Recommendations Error:", error);

    return res.status(500).json({
      message: "Failed to generate AI recommendations",
    });
  }
};

export {
  sendAIMessage,
  getAIInsights,
  getAIRecommendations,
  getChatHistory,
};
