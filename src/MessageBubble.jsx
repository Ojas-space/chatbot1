import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./MessageBubble.css";

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button className="icon-button copy-button" onClick={copy} aria-label="Copy message" title="Copy message">
      {copied ? "✓ Copied" : "▢ Copy"}
    </button>
  );
}

export default function MessageBubble({ role, content, createdAt, onEdit, onDelete, onRegenerate, isLast }) {
  const isUser = role === "user";
  const timeLabel = createdAt
    ? new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(createdAt))
    : "";
  return (
    <article className={`message-row ${role}`}>
      <div className={`message-avatar ${role}`} aria-hidden="true">{isUser ? "Y" : "✳"}</div>
      <div className="message-content">
        <div className="message-heading">
          <span>{isUser ? "You" : "Assistant"}</span>
          {timeLabel && <time className="message-time" dateTime={createdAt}>{timeLabel}</time>}
          {!isUser && content && <CopyButton value={content} />}
          {isUser && <button className="message-action" onClick={() => onEdit?.(content)}>Edit</button>}
          {!isUser && content && isLast && <button className="message-action" onClick={onRegenerate}>Regenerate</button>}
          <button className="message-action danger" onClick={onDelete}>Delete</button>
        </div>
        <div className={`message-bubble ${role}`}>
          {content ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ ...props }) => <a {...props} target="_blank" rel="noreferrer" />,
                pre: ({ children }) => <pre className="code-block">{children}</pre>,
                code: ({ children, className, ...props }) => (
                  <code className={className || "inline-code"} {...props}>{children}</code>
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          ) : (
            <div className="thinking" aria-label="Assistant is thinking"><span /><span /><span /></div>
          )}
        </div>
      </div>
    </article>
  );
}
