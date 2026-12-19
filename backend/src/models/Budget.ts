import mongoose, { Schema } from "mongoose";

interface IBudget {
  user: mongoose.Types.ObjectId;
  category: mongoose.Types.ObjectId;
  amount: number;
  month: number;
  year: number;
}

const BudgetSchema = new Schema<IBudget>(
  {
    user: {
      type: mongoose.Types.ObjectId,
      required: true,
    },
    category: {
      type: mongoose.Types.ObjectId,
      required: true,
      ref: "Category",
    },
    amount: {
      type: Number,
      required: true,
    },
    month: {
      type: Number,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

const Budget = mongoose.model("Budget", BudgetSchema);

export default Budget;
