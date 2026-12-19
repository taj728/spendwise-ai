import mongoose, { Schema } from "mongoose";

interface ITransaction {
  user: mongoose.Types.ObjectId;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: mongoose.Types.ObjectId;
  date: Date;
  description?: string;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    user: {
      type: mongoose.Types.ObjectId,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: true,
    },
    category: {
      type: mongoose.Types.ObjectId,
      required: true,
      ref: "Category",
    },
    date: {
      type: Date,
      required: true,
    },
    description: {
      type: String,
    },
  },
  { timestamps: true },
);
const Transaction = mongoose.model("Transaction", TransactionSchema);

export default Transaction;
