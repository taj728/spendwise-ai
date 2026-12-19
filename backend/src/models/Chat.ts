import mongoose, { Schema } from "mongoose";

interface IChatMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

interface IChat {
  user: mongoose.Types.ObjectId;
  title: string;
  messages: IChatMessage[];
  geminiInteractionId?: string | null;
}

const ChatMessageSchema = new Schema<IChatMessage>({
  role: {
    type: String,
    enum: ["user", "assistant"],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const ChatSchema = new Schema<IChat>(
  {
    user: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    messages: [ChatMessageSchema],

    // Stores the latest Gemini conversation ID
    geminiInteractionId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

const Chat = mongoose.model<IChat>("Chat", ChatSchema);

export default Chat;
