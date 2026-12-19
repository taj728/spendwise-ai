import mongoose, { Schema } from "mongoose";

interface ICategory {
  user: mongoose.Types.ObjectId;
  name: string;
  type: "income" | "expense";
}

const categorySchema = new Schema<ICategory>(
  {
    user: {
      type: mongoose.Types.ObjectId,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: true,
    },
  },
  { timestamps: true },
);

const Category = mongoose.model("Category", categorySchema);

export default Category;
