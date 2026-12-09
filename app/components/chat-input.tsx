"use client";

import { FormEvent, KeyboardEvent, useState, useRef, useEffect } from "react";

type ChatInputProps = {
  onSend: (message: string) => void;
  disabled?: boolean;
};

const SUGGESTED_PROMPTS = [
  { label: "RERA possession delay", prompt: "My builder delayed possession by 2 years. What are my rights under RERA?" },
  { label: "Defective product refund", prompt: "I bought a defective phone online. Seller refuses refund. What can I do?" },
  { label: "Unpaid salary", prompt: "My employer hasn't paid 3 months salary. What legal action can I take?" },
  { label: "Society redevelopment", prompt: "Our housing society is going for redevelopment. What are my rights as a flat owner?" },
  { label: "Wrongful termination", prompt: "I was fired without notice or compensation. Is this legal under labour laws?" },
  { label: "Stamp duty calculation", prompt: "How is stamp duty calculated for property purchase in Maharashtra?" },
];

export function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [value, setValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim().length > 0 && !disabled;

  const submitMessage = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
    setShowSuggestions(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  };

  const handleSelectPrompt = (prompt: string) => {
    setValue(prompt);
    textareaRef.current?.focus();
    setShowSuggestions(false);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
    setShowSuggestions(event.target.value.length === 0);
  };

  const handleFocus = () => {
    setFocused(true);
    if (value.length === 0) setShowSuggestions(true);
  };

  const handleBlur = () => {
    setFocused(false);
    setTimeout(() => setShowSuggestions(false), 200);
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [value]);

  return (
    <div className="relative">
      {/* Suggestions dropdown */}
      {showSuggestions && value.length === 0 && !disabled && (
        <div className="absolute bottom-full left-0 right-0 mb-3 animate-fade-in-up z-10" style={{ transformOrigin: "bottom center" }}>
          <div className="bg-card border border-border rounded-2xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center gap-2.5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span className="text-base font-semibold text-foreground">Suggested questions</span>
            </div>
            <div className="p-3 max-h-72 overflow-y-auto">
              {SUGGESTED_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPrompt(item.prompt)}
                  className="w-full text-left px-4 py-3.5 rounded-xl text-sm text-foreground hover:bg-primary/5 hover:text-primary transition-colors flex items-start gap-3.5 group"
                >
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium group-hover:bg-primary group-hover:text-white transition-colors">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-base mb-0.5">{item.label}</p>
                    <p className="text-sm text-muted/80 line-clamp-2">{item.prompt}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input form */}
      <form onSubmit={handleSubmit} className="border-t border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto w-full max-w-5xl px-4 py-5">
          <div className="relative">
            <div className="flex items-end gap-3.5">
              <label htmlFor="chat-input" className="sr-only">
                Message
              </label>
              <div className="relative min-w-0 flex-1">
                <textarea
                  ref={textareaRef}
                  id="chat-input"
                  rows={1}
                  value={value}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  placeholder="Ask about property, consumer, or employment law..."
                  disabled={disabled}
                  className={`
                    min-h-[56px] max-h-[180px] w-full resize-none rounded-2xl border-2 px-5 py-4 text-base text-foreground outline-none transition-all
                    placeholder:text-muted/70
                    ${disabled
                      ? "bg-muted/30 cursor-not-allowed opacity-60 border-border/50"
                      : focused
                      ? "bg-card border-primary shadow-[0_0_0_4px_rgba(30,58,95,0.15)] dark:shadow-[0_0_0_4px_rgba(59,130,246,0.2)]"
                      : "bg-card border-border/50 hover:border-muted/30"
                    }
                  `}
                  style={{
                    boxShadow: focused && !disabled ? "0 0 0 4px rgba(30, 58, 95, 0.15)" : undefined,
                    lineHeight: 1.6,
                  }}
                />
                {value.length > 0 && !disabled && (
                  <button
                    type="button"
                    onClick={() => setValue("")}
                    className="absolute right-4 bottom-4 p-1.5 rounded-xl text-muted hover:text-foreground hover:bg-muted/20 transition-colors"
                    aria-label="Clear input"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={!canSend}
                className={`
                  inline-flex h-14 shrink-0 w-14 items-center justify-center rounded-2xl transition-all flex-shrink-0
                  ${canSend
                    ? "bg-primary text-white hover:bg-primary-light active:scale-[0.96] shadow-lg shadow-primary/30"
                    : "bg-muted/20 text-muted/40 cursor-not-allowed"
                  }
                `}
                aria-label="Send message"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>

            {/* Hint text */}
            <p className="mt-3 text-center text-sm text-muted/60">
              Presss <kbd className="px-2 py-0.5 rounded bg-muted/30 font-mono text-xs mx-1">Enter</kbd> to send, <kbd className="px-2 py-0.5 rounded bg-muted/30 font-mono text-xs mx-1">Shift+Enter</kbd> for new line
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}