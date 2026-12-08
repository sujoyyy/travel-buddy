"use client";

import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Backpack,
  Compass,
  MapIcon,
  Mic,
  RotateCcw,
  Search,
  Send,
  SparklesIcon,
  Utensils,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

interface QuickPromptItem {
  label: string;
  prompt: string;
  icon: React.ReactNode;
}

export interface AiAssistantCardProps {
  messages?: ChatMessage[];
  onSendMessage?: (text: string, mode: string) => void;
  onReset?: () => void;
  isTyping?: boolean;
  userName?: string;
  title?: string;
  subtitle?: string;
  quickPrompts?: string[];
  className?: string;
  compact?: boolean;
}

const DEFAULT_BADGES: QuickPromptItem[] = [
  {
    label: "Plan a route",
    prompt: "Best 4-day winter trip under ₹15,000 from Delhi",
    icon: <MapIcon aria-hidden="true" className="text-[#2596A6]" />,
  },
  {
    label: "Compare places",
    prompt: "Compare South Goa vs Gokarna",
    icon: <Compass aria-hidden="true" className="text-[#124E66]" />,
  },
  {
    label: "Packing list",
    prompt: "Packing list for Leh-Ladakh",
    icon: <Backpack aria-hidden="true" className="text-[#2596A6]" />,
  },
  {
    label: "Local food",
    prompt: "Local food in Jaipur",
    icon: <Utensils aria-hidden="true" className="text-[#124E66]" />,
  },
  {
    label: "Budget breakdown",
    prompt: "Give me a daily budget breakdown for a 5-day Kerala trip",
    icon: <Wallet aria-hidden="true" className="text-[#2596A6]" />,
  },
  {
    label: "Hidden gems",
    prompt: "Suggest offbeat destinations in North-East India",
    icon: <SparklesIcon aria-hidden="true" className="text-[#124E66]" />,
  },
];

export function AiAssistantCard({
  messages = [],
  onSendMessage,
  onReset,
  isTyping = false,
  title = "How can I help plan your trip?",
  subtitle = "Ask about routes, budgets, weather, or permits across India.",
  quickPrompts,
  className,
  compact = false,
}: AiAssistantCardProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const hasConversation = messages.length > 0;

  useEffect(() => {
    if (hasConversation) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, hasConversation]);

  const handleSubmit = (text?: string) => {
    const value = (text ?? input).trim();
    if (!value || isTyping) return;
    onSendMessage?.(value, "guide-pro");
    if (!text) setInput("");
  };

  const badgeItems: QuickPromptItem[] = quickPrompts
    ? quickPrompts.map((p, idx) => ({
        label: p,
        prompt: p,
        icon: DEFAULT_BADGES[idx % DEFAULT_BADGES.length].icon,
      }))
    : DEFAULT_BADGES;

  return (
    <Card
      className={cn(
        "flex h-full w-full flex-1 flex-col justify-between gap-3 rounded-2xl border-border-warm bg-white p-4 sm:p-6 shadow-none min-h-0",
        compact && "max-w-[480px] min-h-[640px]",
        className
      )}
    >
      {/* Minimal reset control only when chatting */}
      {onReset && hasConversation && (
        <div className="flex items-center justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-8 gap-1.5 text-xs text-[#53727E] hover:text-navy"
          >
            <RotateCcw className="size-3.5" />
            New chat
          </Button>
        </div>
      )}

      {/* Main Body */}
      <CardContent className="flex flex-1 flex-col p-0 min-h-0">
        {!hasConversation ? (
          <div className="flex flex-1 flex-col items-center justify-center space-y-6 px-3 py-4 sm:px-6">
            <div className="flex max-w-lg flex-col space-y-1.5 text-center">
              <h2
                style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
                className="text-3xl sm:text-4xl font-normal tracking-tight text-navy"
              >
                {title}
              </h2>
              <p className="text-sm text-[#53727E]">{subtitle}</p>
            </div>

            <div className="flex max-w-2xl flex-wrap items-center justify-center gap-2">
              {badgeItems.map((item) => (
                <Badge
                  key={item.label}
                  variant="secondary"
                  onClick={() => handleSubmit(item.prompt)}
                  className="h-8 cursor-pointer gap-1.5 rounded-lg border border-border-warm bg-[#F4F9F9] px-3 text-xs font-medium text-navy hover:bg-[#D8EFF0] transition-colors [&_svg]:size-3.5 [&_svg]:shrink-0"
                >
                  {item.icon}
                  {item.label}
                </Badge>
              ))}
            </div>
          </div>
        ) : (
          <div
            data-lenis-prevent
            className="flex-1 overflow-y-auto px-1 py-2 space-y-4 min-h-0"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col",
                  msg.role === "user" ? "items-end" : "items-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "bg-navy text-white rounded-br-sm whitespace-pre-line"
                      : "bg-[#F4F9F9] border border-border-warm text-navy rounded-bl-sm prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5 prose-strong:text-navy"
                  )}
                >
                  {msg.role === "assistant" ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    msg.content
                  )}
                </div>
                <span className="text-[11px] text-[#53727E] mt-1 px-1">
                  {msg.timestamp}
                </span>

                {msg.role === "assistant" &&
                  msg.suggestions &&
                  msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {msg.suggestions.map((sug) => (
                        <Badge
                          key={sug}
                          variant="secondary"
                          onClick={() => handleSubmit(sug)}
                          className="h-7 cursor-pointer rounded-lg border border-border-warm bg-white px-2.5 text-xs font-medium text-navy hover:bg-[#D8EFF0] transition-colors"
                        >
                          {sug}
                        </Badge>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-start">
                <div className="bg-[#F4F9F9] border border-border-warm rounded-xl rounded-bl-sm px-4 py-2.5 text-xs text-[#53727E]">
                  Drafting response...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}

        {/* Composer Dock */}
        <div className="relative mt-auto flex flex-col rounded-xl border border-border-warm bg-white shadow-xs">
          <div className="relative">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Ask me anything about routes, stays, permits, or budgets..."
              className="peer min-h-[76px] resize-none rounded-xl border-none bg-transparent py-3 ps-9 pe-20 text-sm text-navy placeholder:text-[#53727E] shadow-none focus-visible:ring-0"
            />

            <div className="pointer-events-none absolute start-0 top-[14px] flex items-center justify-center ps-3 text-[#53727E]/80">
              <Search className="size-4" />
            </div>

            <div className="absolute end-2 bottom-2.5 flex items-center gap-1">
              <button
                className="flex size-8 items-center justify-center rounded-lg text-[#53727E] transition-colors hover:bg-[#F4F9F9] hover:text-navy cursor-pointer"
                aria-label="Record audio"
                type="button"
              >
                <Mic className="size-4" />
              </button>
              <button
                type="button"
                disabled={!input.trim() || isTyping}
                onClick={() => handleSubmit()}
                aria-label="Send message"
                className="flex size-8 items-center justify-center rounded-lg bg-navy text-white transition-colors hover:bg-[#2596A6] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Send className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export const Component = () => {
  return <AiAssistantCard compact />;
};
