import mongoose from "mongoose";

async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log("Database Connected");
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(err.message);
    }
  }
}

export default connectDB;
