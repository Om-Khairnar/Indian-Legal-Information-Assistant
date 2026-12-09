"use client";

import { MarkdownRenderer } from "./markdown-renderer";

type ChatMessageProps = {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  isStreaming?: boolean;
  timestamp?: number;
};

export function ChatMessage({ role, content, sources, isStreaming, timestamp }: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div
      className={`flex w-full gap-3 animate-fade-in-up ${isUser ? "flex-row-reverse" : ""}`}
    >
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
          isUser
            ? "bg-primary text-white order-2"
            : "bg-accent/10 text-accent border border-accent/20"
        }`}
        aria-hidden="true"
      >
        {isUser ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8" />
            <path d="M12 17v4" />
          </svg>
        )}
      </div>

      {/* Message bubble */}
      <div className={`flex-1 max-w-[85%] ${isUser ? "text-right" : ""}`}>
        <div
          className={`inline-block rounded-2xl px-4 py-3 text-sm leading-7 ${
            isUser
              ? "rounded-tr-none bg-primary text-white shadow-sm"
              : "rounded-tl-none bg-card border border-border shadow-sm"
          }`}
        >
          <div className={`prose prose-sm max-w-none dark:prose-invert ${isUser ? "prose-invert" : ""}`}>
            <MarkdownRenderer content={content} />
          </div>

          {/* Sources */}
          {sources && sources.length > 0 && !isUser && (
            <div className="mt-3 pt-3 border-t border-border/50">
              <p className="text-xs font-medium text-muted mb-2 flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Sources
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sources.map((source, idx) => (
                  <span
                    key={`${source}-${idx}`}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-card-hover border border-border rounded-full text-muted hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all cursor-default"
                    title={source}
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                    {source}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Streaming indicator */}
          {isStreaming && (
            <div className="mt-2 flex items-center gap-1.5 text-muted">
              <span className="animate-pulse-slow">●</span>
              <span className="animate-pulse-slow" style={{ animationDelay: "0.2s" }}>●</span>
              <span className="animate-pulse-slow" style={{ animationDelay: "0.4s" }}>●</span>
              <span className="text-xs ml-1">Generating...</span>
            </div>
          )}
        </div>

        <p className="mt-1.5 text-xs text-muted/70 text-right">{timestamp ? formatTime(new Date(timestamp)) : ""}</p>
      </div>
    </div>
  );
}

function formatTime(date: Date): string {
  // Use a fixed locale to ensure consistent formatting between server and client
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}