import mongoose, { Schema } from "mongoose";

interface IGoal {
  user: mongoose.Types.ObjectId;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: Date;
  status: "active" | "completed";
}

const GoalSchema = new Schema<IGoal>(
  {
    user: {
      type: mongoose.Types.ObjectId,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    targetAmount: {
      type: Number,
      required: true,
    },
    currentAmount: {
      type: Number,
      default: 0,
    },
    deadline: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active",
    },
  },
  { timestamps: true },
);

const Goal = mongoose.model("Goal", GoalSchema);

export default Goal;
