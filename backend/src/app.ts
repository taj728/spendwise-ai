import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import errorMiddleware from "./middleware/errorMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import TransactionRoutes from "./routes/transactionRoutes.js";
import categoriesRouter from "./routes/categoryRoutes.js";
import dashboardRouter from "./routes/dashboardRoutes.js";
import budgetRouter from "./routes/budgetRoutes.js";
import goalRouter from "./routes/goalRoutes.js";
import reportRouter from "./routes/reportRoutes.js";
import AiRoutes from "./routes/aiRoutes.js";
const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

// Authentication Routes
app.use("/api/auth", authRoutes);

// Transaction Routes
app.use("/api/transactions", TransactionRoutes);

// Categories Routes
app.use("/api/categories", categoriesRouter);

// Dashboard Routes
app.use("/api/dashboard", dashboardRouter);

// Budget Routes
app.use("/api/budgets", budgetRouter);

// Goal Routes
app.use("/api/goals", goalRouter);

// Report Routes
app.use("/api/reports", reportRouter);

// Ai routes
app.use("/api/ai", AiRoutes);

// Error handling middleware (always last)
app.use(errorMiddleware);
export default app;
