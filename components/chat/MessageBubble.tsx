/**
 * components/chat/MessageBubble.tsx — Individual chat message with citation chips.
 *
 * design.md §7: Chat citations rendered as pill chips using --accent at 15% background tint
 * with --accent text, radius-full.
 *
 * Renders Markdown without external packages: bold, italic, headings, code blocks,
 * inline code, ordered lists, unordered lists, and plain paragraphs.
 */
"use client";

import React, { useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Bot, User, FileCode, Copy, Check } from "lucide-react";
import type { ChatMessage, ParsedCitation } from "@/hooks/use-chat-session";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface MessageBubbleProps {
  message: ChatMessage;
  parseCitations: (text: string) => ParsedCitation[];
  onCitationClick?: (modulePath: string) => void;
}

// ---------------------------------------------------------------------------
// Lightweight Markdown renderer (no external deps)
// ---------------------------------------------------------------------------

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = useCallback(() => {
    void navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [code]);

  return (
    <div className="relative group my-3 rounded-lg overflow-hidden border border-border bg-black/40">
      {lang && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-black/30 border-b border-border">
          <span className="text-[11px] font-mono text-muted-foreground">{lang}</span>
          <button
            onClick={handleCopy}
            title="Copy code"
            className="flex items-center gap-1 text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-green-400" />
                <span className="text-green-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
      {!lang && (
        <button
          onClick={handleCopy}
          title="Copy code"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1 text-[11px] font-mono text-muted-foreground hover:text-foreground transition-all"
        >
          {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
        </button>
      )}
      <pre className="p-3 overflow-x-auto text-[13px] font-mono text-foreground leading-6">
        <code>{code}</code>
      </pre>
    </div>
  );
}

type MdToken =
  | { kind: "heading"; level: 1 | 2 | 3 | 4; text: string }
  | { kind: "code_block"; lang: string; code: string }
  | { kind: "bullet_list"; items: string[] }
  | { kind: "ordered_list"; items: string[] }
  | { kind: "paragraph"; text: string }
  | { kind: "blank" };

function tokenize(md: string): MdToken[] {
  const lines = md.split("\n");
  const tokens: MdToken[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";

    // Fenced code block
    const fenceMatch = line.match(/^```(\w*)$/);
    if (fenceMatch) {
      const lang = fenceMatch[1] ?? "";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i++;
      }
      tokens.push({ kind: "code_block", lang, code: codeLines.join("\n") });
      i++; // skip closing ```
      continue;
    }

    // Heading
    const h4 = line.match(/^####\s+(.+)/);
    const h3 = line.match(/^###\s+(.+)/);
    const h2 = line.match(/^##\s+(.+)/);
    const h1 = line.match(/^#\s+(.+)/);
    if (h4) { tokens.push({ kind: "heading", level: 4, text: h4[1]! }); i++; continue; }
    if (h3) { tokens.push({ kind: "heading", level: 3, text: h3[1]! }); i++; continue; }
    if (h2) { tokens.push({ kind: "heading", level: 2, text: h2[1]! }); i++; continue; }
    if (h1) { tokens.push({ kind: "heading", level: 1, text: h1[1]! }); i++; continue; }

    // Unordered list
    if (/^[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(/^[-*+]\s+/, ""));
        i++;
      }
      tokens.push({ kind: "bullet_list", items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(/^\d+\.\s+/, ""));
        i++;
      }
      tokens.push({ kind: "ordered_list", items });
      continue;
    }

    // Blank line
    if (line.trim() === "") {
      tokens.push({ kind: "blank" });
      i++;
      continue;
    }

    // Paragraph — collect until blank or structural element
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() !== "" &&
      !/^[#`\-*+]/.test(lines[i] ?? "") &&
      !/^\d+\.\s+/.test(lines[i] ?? "")
    ) {
      paraLines.push(lines[i] ?? "");
      i++;
    }
    if (paraLines.length > 0) {
      tokens.push({ kind: "paragraph", text: paraLines.join(" ") });
    }
  }

  return tokens;
}

/** Render inline markdown: **bold**, *italic*, `code`, backtick paths */
function renderInline(text: string): React.ReactNode[] {
  // Split on **bold**, *italic*, `code`
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={idx} className="italic">{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={idx} className="px-1.5 py-0.5 rounded text-[13px] font-mono bg-black/40 border border-border text-accent">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function RenderedMarkdown({ text }: { text: string }) {
  const tokens = useMemo(() => tokenize(text), [text]);

  return (
    <div className="space-y-2">
      {tokens.map((token, idx) => {
        if (token.kind === "blank") return null;

        if (token.kind === "code_block") {
          return <CodeBlock key={idx} code={token.code} lang={token.lang} />;
        }

        if (token.kind === "heading") {
          const cls =
            token.level === 1
              ? "text-base font-heading font-bold text-foreground mt-3 mb-1"
              : token.level === 2
                ? "text-[15px] font-heading font-semibold text-foreground mt-3 mb-1"
                : token.level === 3
                  ? "text-sm font-heading font-semibold text-foreground mt-2 mb-0.5"
                  : "text-sm font-semibold text-muted-foreground mt-2 mb-0.5";
          return (
            <div key={idx} className={cls}>
              {renderInline(token.text)}
            </div>
          );
        }

        if (token.kind === "bullet_list") {
          return (
            <ul key={idx} className="space-y-1 pl-4 my-1">
              {token.items.map((item, j) => (
                <li key={j} className="flex gap-2 text-sm leading-relaxed text-foreground">
                  <span className="text-accent mt-1.5 shrink-0 w-1 h-1 rounded-full bg-accent block" />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (token.kind === "ordered_list") {
          return (
            <ol key={idx} className="space-y-1 pl-4 my-1 list-decimal list-outside">
              {token.items.map((item, j) => (
                <li key={j} className="text-sm leading-relaxed text-foreground pl-1">
                  {renderInline(item)}
                </li>
              ))}
            </ol>
          );
        }

        // Paragraph
        return (
          <p key={idx} className="text-sm leading-7 text-foreground">
            {renderInline(token.text)}
          </p>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function MessageBubble({ message, parseCitations, onCitationClick }: MessageBubbleProps) {
  const isUser = message.role === "user";

  const { cleanText, citations } = useMemo(() => {
    if (isUser) return { cleanText: message.content, citations: [] };

    const found = parseCitations(message.content);
    // Replace [[path:...]] markers with backtick path for display
    const clean = message.content.replace(/\[\[path:([^\]]+)\]\]/g, "`$1`");
    // Deduplicate by path
    const unique = Array.from(new Map(found.map((c) => [c.path, c])).values());
    return { cleanText: clean, citations: unique };
  }, [message.content, isUser, parseCitations]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
          isUser
            ? "bg-primary/15 border-primary/30 text-primary"
            : "bg-accent/15 border-accent/30 text-accent"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] space-y-2 ${isUser ? "items-end flex flex-col" : ""}`}>
        <div
          className={`px-4 py-3 rounded-xl break-words ${
            isUser
              ? "bg-primary/10 border border-primary/20 text-foreground rounded-tr-sm text-sm leading-relaxed whitespace-pre-wrap"
              : "bg-surface-elevated border border-border text-foreground rounded-tl-sm"
          }`}
        >
          {isUser ? cleanText : <RenderedMarkdown text={cleanText} />}
        </div>

        {/* Citation chips — design.md §7: accent color, radius-full */}
        {citations.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {citations.map((citation) => (
              <button
                key={citation.path}
                onClick={() => onCitationClick?.(citation.path)}
                title={`Jump to ${citation.path} in the 3D graph`}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono border transition-all duration-150
                  bg-accent/10 border-accent/25 text-accent
                  hover:bg-accent/20 hover:border-accent/50 cursor-pointer"
              >
                <FileCode className="w-3 h-3 shrink-0" />
                <span className="max-w-[180px] truncate">
                  {citation.path.split("/").pop() ?? citation.path}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

