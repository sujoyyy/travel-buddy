"use client";

import React, { useState } from "react";
import { ChatMessage } from "@/lib/types";
import { AiAssistantCard } from "@/components/ui/ai-assistant-card";

interface ChatInterfaceProps {
  initialMessages?: ChatMessage[];
  contextTitle?: string;
  contextSubtitle?: string;
  quickPrompts?: string[];
  tripDestination?: string;
}

export function ChatInterface({
  initialMessages = [],
  contextTitle = "How can I help plan your trip?",
  contextSubtitle = "Ask about routes, budgets, weather, or permits across India.",
  quickPrompts,
  tripDestination,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = async (text: string, mode?: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          mode,
          tripDestination,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch response");
      }

      const replyMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      const errorMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: `Sorry, I couldn't reach the AI service right now (${message}). Please try again.`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <AiAssistantCard
      messages={messages}
      onSendMessage={sendMessage}
      onReset={() => setMessages([])}
      isTyping={isTyping}
      title={contextTitle}
      subtitle={contextSubtitle}
      quickPrompts={quickPrompts}
    />
  );
}
