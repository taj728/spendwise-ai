import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import ReactMarkdown from "react-markdown";

import { getAIChatHistory, sendAIMessage } from "../services/ai";

import type { ChatMessageI } from "../types/chat";

// Fetch previous chat messages
function Chatbot() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [input, setInput] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessageI[]>([]);

  const [isFetchingHistory, setIsFetchingHistory] = useState<boolean>(false);
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);

  const [chatError, setChatError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Smooth scroll to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [messages, isOpen, isSendingMessage]);

  // Fetch history when chatbot opens
  useEffect(() => {
    if (!isOpen) return;

    async function fetchChatHistory() {
      try {
        setIsFetchingHistory(true);
        setChatError(null);

        const data = await getAIChatHistory();

        setMessages(data.messages);
      } catch (err) {
        if (err instanceof Error) {
          setChatError(err.message);
        } else {
          setChatError("Failed to load chat history");
        }
      } finally {
        setIsFetchingHistory(false);
      }
    }

    fetchChatHistory();
  }, [isOpen]);

  // Send message
  async function handleSendMessage(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedMessage = input.trim();

    if (!trimmedMessage || isSendingMessage || isFetchingHistory) return;

    const newMessage: ChatMessageI = {
      role: "user",
      content: trimmedMessage,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setIsSendingMessage(true);
    setChatError(null);

    try {
      const data = await sendAIMessage(trimmedMessage);

      const aiMessage: ChatMessageI = {
        role: "assistant",
        content: data.reply,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      if (err instanceof Error) {
        setChatError(err.message);
      } else {
        setChatError("Failed to generate AI response");
      }
    } finally {
      setIsSendingMessage(false);
    }
  }

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#294b3a]  cursor-pointer text-2xl text-white shadow-lg transition hover:scale-105 hover:bg-[#203c2e] sm:bottom-6 sm:right-6"
          aria-label="Open SpendWise AI chatbot"
        >
          ✦
        </button>
      )}

      {/* Chatbot Panel */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 flex h-[600px] max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[420px] flex-col overflow-hidden rounded-2xl border border-[#e9ede7] bg-white shadow-2xl sm:bottom-6 sm:right-6">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between bg-[#294b3a] px-4 py-4 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl text-white">
                ✦
              </div>

              <div className="min-w-0">
                <h2 className="truncate font-semibold text-white">
                  SpendWise AI
                </h2>

                <p className="mt-0.5 truncate text-xs text-white/70">
                  Your personal finance assistant
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="ml-2 shrink-0 rounded-lg px-2 py-1 text-2xl leading-none cursor-pointer text-white/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Close chatbot"
            >
              &times;
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-[#f7f8f5] p-3 sm:p-4">
            {isFetchingHistory ?
              <div className="flex flex-1 items-center justify-center">
                <p className="text-sm text-[#929b92]">
                  Loading conversation...
                </p>
              </div>
            : messages.length === 0 && !chatError ?
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf0e9] text-2xl text-[#294b3a]">
                  ✦
                </div>

                <h3 className="mt-4 font-semibold text-[#29352c]">
                  Ask SpendWise AI
                </h3>

                <p className="mt-2 max-w-[250px] text-sm leading-6 text-[#929b92]">
                  Ask questions about your expenses, budgets, and savings goals.
                </p>
              </div>
            : messages.map((message, index) => (
                <div
                  key={`${message.createdAt}-${index}`}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] break-words whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user" ?
                        "rounded-br-sm bg-[#294b3a] text-white"
                      : "rounded-bl-sm border border-[#e9ede7] bg-white text-[#39463c]"
                    }`}
                  >
                    {message.role === "assistant" ?
                      <div className="break-words [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-[#29352c] [&_h1]:mb-2 [&_h1]:mt-3 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:mt-3 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:font-semibold [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-[#f1f3ef] [&_pre]:p-3 [&_code]:rounded [&_code]:bg-[#f1f3ef] [&_code]:px-1">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    : message.content}
                  </div>
                </div>
              ))
            }

            {/* AI Thinking Indicator */}
            {isSendingMessage && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-[#e9ede7] bg-white px-4 py-3 text-sm text-[#929b92]">
                  AI is thinking...
                </div>
              </div>
            )}

            {/* Error Message */}
            {chatError && (
              <p className="text-center text-sm text-red-500">{chatError}</p>
            )}

            {/* Scroll Target */}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form
            onSubmit={handleSendMessage}
            className="flex shrink-0 items-center gap-2 border-t border-[#e9ede7] bg-white p-3 sm:p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask something..."
              disabled={isSendingMessage || isFetchingHistory}
              className="min-w-0 flex-1 rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-3 py-3 text-sm text-[#29352c] outline-none transition placeholder:text-[#a0a89f] focus:border-[#294b3a] disabled:opacity-60 sm:px-4"
            />

            <button
              type="submit"
              disabled={!input.trim() || isSendingMessage || isFetchingHistory}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#294b3a] text-lg text-white transition hover:bg-[#203c2e] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              ↑
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default Chatbot;
