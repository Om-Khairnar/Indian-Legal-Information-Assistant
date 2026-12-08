"use client";

import type { JSX } from "react";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  // Simple markdown parsing for common elements
  const parseMarkdown = (text: string): React.ReactNode[] => {
    const lines = text.split("\n");
    const nodes: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeBlockContent = "";
    let codeBlockLang = "";
    let inList = false;
    let listItems: string[] = [];
    let listType: "ul" | "ol" = "ul";

    const flushList = () => {
      if (listItems.length > 0) {
        const listKey = `list-${nodes.length}`;
        nodes.push(
          listType === "ul" ? (
            <ul key={listKey} className="list-disc list-inside space-y-1.5 ml-2">
              {listItems.map((item, idx) => (
                <li key={idx} className="leading-7">{parseInline(item)}</li>
              ))}
            </ul>
          ) : (
            <ol key={listKey} className="list-decimal list-inside space-y-1.5 ml-2">
              {listItems.map((item, idx) => (
                <li key={idx} className="leading-7">{parseInline(item)}</li>
              ))}
            </ol>
          )
        );
        listItems = [];
        inList = false;
      }
    };

    const parseInline = (text: string): React.ReactNode => {
      // Handle bold, italic, code, links
      const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`|\[.*?\]\(.*?\))/);
      return parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={idx}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("*") && part.endsWith("*") && !part.startsWith("**")) {
          return <em key={idx}>{part.slice(1, -1)}</em>;
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return <code key={idx} className="bg-muted/20 px-1.5 py-0.5 rounded text-sm font-mono">{part.slice(1, -1)}</code>;
        }
        // Links: [text](url)
        const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
        if (linkMatch) {
          return (
            <a key={idx} href={linkMatch[2]} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:text-primary-light">
              {linkMatch[1]}
            </a>
          );
        }
        return <span key={idx}>{part}</span>;
      });
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Code blocks
      if (trimmed.startsWith("```")) {
        if (!inCodeBlock) {
          flushList();
          inCodeBlock = true;
          codeBlockLang = trimmed.slice(3).trim();
          codeBlockContent = "";
        } else {
          inCodeBlock = false;
          nodes.push(
            <pre key={`code-${nodes.length}`} className="bg-card border border-border rounded-lg p-4 overflow-x-auto my-3">
              <code className={`text-sm font-mono leading-relaxed language-${codeBlockLang}`}>{codeBlockContent}</code>
            </pre>
          );
          codeBlockContent = "";
        }
        continue;
      }

      if (inCodeBlock) {
        codeBlockContent += line + "\n";
        continue;
      }

      // Headings
      const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        flushList();
        const level = headingMatch[1].length;
        const headingText = headingMatch[2];
        const Tag = `h${level}` as keyof JSX.IntrinsicElements;
        nodes.push(
          <Tag key={nodes.length} className={`font-bold mt-4 mb-2 ${level === 1 ? "text-lg" : level === 2 ? "text-base" : "text-sm"}`}>
            {parseInline(headingText)}
          </Tag>
        );
        continue;
      }

      // Blockquotes
      if (trimmed.startsWith(">")) {
        flushList();
        const quoteContent = trimmed.slice(1).trim();
        nodes.push(
          <blockquote key={nodes.length} className="border-l-3 border-primary pl-3 my-3 text-muted italic">
            {parseInline(quoteContent)}
          </blockquote>
        );
        continue;
      }

      // Lists
      const ulMatch = trimmed.match(/^[\-\*\+]\s+(.+)$/);
      const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (ulMatch || olMatch) {
        if (!inList) {
          inList = true;
          listType = ulMatch ? "ul" : "ol";
        }
        listItems.push(ulMatch ? ulMatch[1] : (olMatch ? olMatch[1] : ""));
        continue;
      }

      // Horizontal rule
      if (trimmed.match(/^[\-\*\_]{3,}$/)) {
        flushList();
        nodes.push(<hr key={nodes.length} className="my-4 border-border" />);
        continue;
      }

      // Regular paragraph
      if (trimmed) {
        flushList();
        nodes.push(
          <p key={nodes.length} className="leading-7">
            {parseInline(line)}
          </p>
        );
      } else if (nodes.length > 0) {
        // Empty line - add spacing
        const lastNode = nodes[nodes.length - 1];
        if (lastNode && typeof lastNode === "object" && "props" in lastNode) {
          // Add a small spacer
        }
      }
    }

    flushList();
    return nodes;
  };

  return <div className="text-sm">{parseMarkdown(content)}</div>;
}