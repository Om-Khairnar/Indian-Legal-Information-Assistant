"use client";

import { useEffect, useRef, useState } from "react";
import { ChatInput } from "./chat-input";
import { ChatMessage } from "./chat-message";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  timestamp: number;
};

const initialMessages: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Namaste! I'm your **Indian Legal Information Assistant**. I answer questions using the Property, Consumer, and Employment law documents in my knowledge base.\n\n**What I can help with:**\n- **Property**: RERA, sale deeds, registration, land revenue, stamp duty, housing societies\n- **Consumer**: E-commerce refunds, defective products, unfair trade practices, mediation\n- **Employment**: Unpaid wages, wrongful termination, POSH, shops act, industrial disputes\n\n**Disclaimer**: I provide general legal information only, not legal advice. Consult a qualified lawyer for your specific situation.",
    sources: [],
    timestamp: Date.now(),
  },
];

const DOMAINS = [
  { id: "property", label: "Property Law", icon: "🏠", color: "bg-blue-500" },
  { id: "consumer", label: "Consumer Law", icon: "🛒", color: "bg-orange-500" },
  { id: "employment", label: "Employment Law", icon: "👷", color: "bg-green-600" },
];

export function Chat() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(content: string) {
    const now = Date.now();
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: now,
    };

    setMessages((current) => [...current, userMessage]);
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content }),
      });

      const data = (await response.json()) as { message?: string; error?: string; sources?: string[] };

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to get a response");
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.message ?? "No response generated.",
        sources: data.sources,
        timestamp: Date.now(),
      };

      setMessages((current) => [...current, assistantMessage]);
    } catch (error) {
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          error instanceof Error
            ? `Sorry, something went wrong: ${error.message}`
            : "Sorry, something went wrong. Please try again.",
        timestamp: Date.now(),
      };

      setMessages((current) => [...current, assistantMessage]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                <path d="M15 18H9" />
                <path d="M17 18H9" />
                <path d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
                <line x1="14" y1="2" x2="14" y2="6" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">Indian Legal Assistant</h1>
              <p className="text-xs text-muted">General legal information • Not legal advice</p>
            </div>
          </div>

          {/* Domain pills */}
          <div className="flex items-center gap-1.5">
            {DOMAINS.map((domain) => (
              <span
                key={domain.id}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${domain.color}/10 text-[${domain.color.replace("bg-", "")}] border border-[${domain.color.replace("bg-", "")}]/20`}
              >
                <span aria-hidden="true">{domain.icon}</span>
                {domain.label}
              </span>
            ))}
          </div>
        </div>

        {/* Disclaimer banner */}
        <button
          onClick={() => setShowDisclaimer(!showDisclaimer)}
          className="w-full mx-auto max-w-3xl px-4 pb-3 text-left"
          aria-expanded={showDisclaimer}
        >
          <div className="flex items-center justify-between text-xs text-muted/80 hover:text-muted transition-colors">
            <span className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span>Disclaimer: Not legal advice. Consult a qualified lawyer.</span>
            </span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform ${showDisclaimer ? "rotate-180" : ""}`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </button>

        {showDisclaimer && (
          <div className="mx-auto w-full max-w-3xl px-4 pb-3 animate-fade-in-up border-t border-border pt-3">
            <div className="text-xs text-muted/90 space-y-1">
              <p>This assistant provides general legal information from Indian law documents (Property, Consumer, Employment). It does not create an attorney-client relationship.</p>
              <p>The information may not reflect the latest amendments or court judgments. Laws vary by state and personal circumstances.</p>
              <p className="font-medium">For binding legal advice, consult a qualified advocate licensed in your jurisdiction.</p>
            </div>
          </div>
        )}
      </header>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-4">
          {messages.map((message, idx) => (
            <ChatMessage
              key={message.id}
              role={message.role}
              content={message.content}
              sources={message.sources}
              isStreaming={idx === messages.length - 1 && message.role === "assistant" && isSending}
              timestamp={message.timestamp}
            />
          ))}

          {isSending && (
            <ChatMessage
              role="assistant"
              content=""
              isStreaming={true}
              timestamp={Date.now()}
            />
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isSending} />
    </div>
  );
}