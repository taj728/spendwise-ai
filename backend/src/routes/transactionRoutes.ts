import { Router } from "express";
import verifyToken from "../middleware/authMiddleware.js";
import {
  createTransaction,
  deleteTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
  getTransactionSummary,
} from "../controllers/transactionController.js";

const TransactionRoutes = Router();

TransactionRoutes.use(verifyToken);

//To create a New Transaction
TransactionRoutes.post("/", createTransaction);

// To get a particular Transaction
TransactionRoutes.get("/:id", getTransactionById);

// To get all transaction
TransactionRoutes.get("/", getAllTransactions);

// To update a particular transaction
TransactionRoutes.put("/:id", updateTransaction);

// To delete a transaction
TransactionRoutes.delete("/:id", deleteTransaction);

// To get summary (total_income,total_expense,balance)
TransactionRoutes.get("/summary", getTransactionSummary);

export default TransactionRoutes;
