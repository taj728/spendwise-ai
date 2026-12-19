interface ChatMessageI {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

interface ChatHistoryResponseI {
  message: string;
  messages: ChatMessageI[];
}

interface SendMessageResponseI {
  message: string;
  reply: string;
}

export type { ChatMessageI, ChatHistoryResponseI, SendMessageResponseI };
