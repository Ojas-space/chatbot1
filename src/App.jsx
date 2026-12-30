import { useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble.jsx";
import ConversationStats from "./ConversationStats.jsx";
import ConversationSidebar from "./ConversationSidebar.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";
import ModelSettings from "./ModelSettings.jsx";
import { PROMPT_TEMPLATES } from "./promptTemplates.js";
import { SHORTCUTS } from "./shortcuts.js";
import { useConversations } from "./useConversations.js";
import { useLocalSettings } from "./useLocalSettings.js";
import { exportConversation } from "./exportConversation.js";
import { exportConversationJSON } from "./exportConversationJSON.js";
import { validateConversationImport } from "./importConversation.js";
import "./App.css";

const CHAT_URL = "http://localhost:11434/api/chat";
const TAGS_URL = "http://localhost:11434/api/tags";
const DEFAULT_MODEL = "qwen2.5-coder:7b";
const FALLBACK_MODELS = ["qwen2.5-coder:7b", "qwen3:14b"];
const SUGGESTIONS = [
  { icon: "⌘", label: "Explain a concept", prompt: "Explain a difficult concept in simple terms, with an example." },
  { icon: "⌁", label: "Debug some code", prompt: "Help me debug this code and explain the issue step by step." },
  { icon: "✳", label: "Brainstorm ideas", prompt: "Give me five creative project ideas I can build as a beginner." },
];
const makeId = () => globalThis.crypto?.randomUUID?.() || `chat-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function App() {
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [models, setModels] = useState(FALLBACK_MODELS);
  const [modelDetails, setModelDetails] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [modelSettings, setModelSettings] = useLocalSettings();
  const [refreshingModels, setRefreshingModels] = useState(false);
  const [modelError, setModelError] = useState("");
  const [runtimeOnline, setRuntimeOnline] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [historySearch, setHistorySearch] = useState("");
  const [historySort, setHistorySort] = useState("recent");
  const abortRef = useRef(null);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const { conversations, setConversations, activeId, setActiveId } = useConversations();

  useEffect(() => {
    const active = conversations.find((chat) => chat.id === activeId);
    setMessages(active?.messages ?? []);
  }, [activeId, conversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function refreshModels() {
    setRefreshingModels(true);
    setModelError("");
    try {
      const response = await fetch(TAGS_URL);
      if (!response.ok) throw new Error("Ollama model list request failed.");
      const data = await response.json();
      const installed = data.models || [];
      const names = installed.map((item) => item.name).filter(Boolean);
      if (!names.length) throw new Error("No installed models found. Pull a model with Ollama first.");
      setModels(names);
      setModelDetails(installed);
      setRuntimeOnline(true);
      setModel((current) => names.includes(current) ? current : names[0]);
    } catch (err) {
      setRuntimeOnline(false);
      setModelError(err instanceof Error ? err.message : "Could not refresh models.");
    } finally {
      setRefreshingModels(false);
    }
  }

  useEffect(() => { refreshModels(); }, []);

  useEffect(() => {
    const field = textareaRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${Math.min(field.scrollHeight, 180)}px`;
  }, [input]);

  function saveMessages(nextMessages) {
    setMessages(nextMessages);
    setConversations((current) => {
      const existing = current.find((chat) => chat.id === activeId);
      const firstPrompt = nextMessages.find((message) => message.role === "user")?.content;
      const updated = {
        id: activeId,
        title: existing?.title || (firstPrompt ? firstPrompt.slice(0, 42) : "New conversation"),
        messages: nextMessages,
        updatedAt: new Date().toISOString(),
      };
      return [updated, ...current.filter((chat) => chat.id !== activeId)];
    });
  }

  function createConversation() {
    if (isStreaming) return;
    const id = makeId();
    setConversations((current) => [{ id, title: "New conversation", messages: [], updatedAt: new Date().toISOString() }, ...current]);
    setActiveId(id);
    setMessages([]);
    setInput("");
    setError("");
  }

  const visibleConversations = conversations.filter((chat) => `${chat.title} ${chat.messages.map((m) => m.content).join(" ")}`.toLowerCase().includes(historySearch.toLowerCase())).sort((left, right) => historySort === "alpha" ? (left.title || "").localeCompare(right.title || "") : historySort === "oldest" ? new Date(left.updatedAt || 0) - new Date(right.updatedAt || 0) : Number(Boolean(right.pinned)) - Number(Boolean(left.pinned)) || new Date(right.updatedAt || 0) - new Date(left.updatedAt || 0));

  function exportActiveJSON() {
    const active = conversations.find((chat) => chat.id === activeId) || { title: "Conversation", messages };
    const blob = new Blob([exportConversationJSON(active)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = "conversation.json"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportActive() {
    const active = conversations.find((chat) => chat.id === activeId) || { title: "Conversation", messages };
    const blob = new Blob([exportConversation(active)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = `${(active.title || "conversation").replace(/[^a-z0-9-_]+/gi, "-").slice(0, 50)}.md`; link.click(); URL.revokeObjectURL(url);
  }

  async function importChat(event) {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file) return;
    try {
      const imported = validateConversationImport(JSON.parse(await file.text()));
      setConversations((current) => [imported, ...current]); setActiveId(imported.id); setMessages(imported.messages); setError("");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not import that file."); }
  }

  function renameConversation(id) {
    const current = conversations.find((chat) => chat.id === id);
    const title = window.prompt("Rename conversation", current?.title || "New conversation");
    if (title?.trim()) setConversations((items) => items.map((chat) => chat.id === id ? { ...chat, title: title.trim().slice(0, 80) } : chat));
  }

  function togglePin(id) {
    setConversations((current) => current.map((chat) => chat.id === id ? { ...chat, pinned: !chat.pinned } : chat));
  }

  function selectConversation(id) {
    if (isStreaming) return;
    setActiveId(id);
    setError("");
    setEditingIndex(null);
  }

  function deleteConversation(id) {
    if (isStreaming && id === activeId) return;
    const remaining = conversations.filter((chat) => chat.id !== id);
    setConversations(remaining);
    if (id === activeId) {
      const next = remaining[0];
      if (next) setActiveId(next.id);
      else {
        const freshId = makeId();
        setConversations([{ id: freshId, title: "New conversation", messages: [], updatedAt: new Date().toISOString() }]);
        setActiveId(freshId);
        setMessages([]);
      }
    }
  }

  async function requestAnswer(history, { replaceLast = false } = {}) {
    if (isStreaming) return;
    setError("");
    const timestamp = new Date().toISOString();
    const base = replaceLast ? history : [...history, { role: "assistant", content: "", createdAt: timestamp }];
    saveMessages(base);
    setIsStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;
    let answer = replaceLast ? "" : "";
    try {
      const response = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ model: conversations.find((chat) => chat.id === activeId)?.model || model, messages: [...(modelSettings.systemPrompt.trim() ? [{ role: "system", content: modelSettings.systemPrompt.trim() }] : []), ...history], options: { temperature: modelSettings.temperature, num_ctx: modelSettings.context }, stream: true }),
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(`Ollama returned ${response.status}: ${detail || response.statusText}`);
      }
      if (!response.body) throw new Error("Ollama returned an empty response.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let receivedDone = false;
      const consume = (line) => {
        if (!line.trim()) return;
        const chunk = JSON.parse(line);
        if (chunk.error) throw new Error(chunk.error);
        if (chunk.message?.content) answer += chunk.message.content;
        if (chunk.done) receivedDone = true;
        if (chunk.message?.content) {
          const current = [...history, { role: "assistant", content: answer, createdAt: timestamp }];
          saveMessages(current);
        }
      };
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(String.fromCharCode(10));
        buffer = lines.pop() ?? "";
        for (const line of lines) consume(line);
      }
      buffer += decoder.decode();
      if (buffer.trim()) consume(buffer);
      if (!receivedDone && !answer) throw new Error("The response ended before Ollama returned a complete answer.");
      saveMessages([...history, { role: "assistant", content: answer, createdAt: timestamp, incomplete: !receivedDone }]);
    } catch (err) {
      if (err.name === "AbortError") {
        saveMessages([...history, ...(answer ? [{ role: "assistant", content: answer, createdAt: timestamp, stopped: true }] : [])]);
      } else {
        const message = err instanceof Error ? err.message : "Something went wrong.";
        setError(message.toLowerCase().includes("fetch")
          ? "Can't reach Ollama at localhost:11434. Check that Ollama is running and OLLAMA_ORIGINS allows this page."
          : message);
        saveMessages(history);
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
      textareaRef.current?.focus();
    }
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || isStreaming) return;
    const history = [...messages, { role: "user", content: text, createdAt: new Date().toISOString() }];
    setInput("");
    setEditingIndex(null);
    await requestAnswer(history);
  }

  function editMessage(index, content) {
    if (isStreaming) return;
    setEditingIndex(index);
    setInput(content);
    textareaRef.current?.focus();
  }

  function resendEdited() {
    if (editingIndex === null || !input.trim()) return;
    const history = [...messages.slice(0, editingIndex), { role: "user", content: input.trim(), createdAt: new Date().toISOString() }];
    setEditingIndex(null);
    setInput("");
    requestAnswer(history);
  }

  function regenerate() {
    if (isStreaming || !messages.length) return;
    const lastUserIndex = messages.map((message) => message.role).lastIndexOf("user");
    if (lastUserIndex < 0) return;
    requestAnswer(messages.slice(0, lastUserIndex + 1));
  }

  function stopGeneration() {
    abortRef.current?.abort();
  }

  function deleteMessage(index) {
    if (isStreaming) return;
    saveMessages(messages.filter((_, itemIndex) => itemIndex !== index));
  }

  function clearConversation() {
    saveMessages([]);
    setShowClearConfirm(false);
  }

  useEffect(() => {
    function globalKeys(event) {
      const modifier = event.ctrlKey || event.metaKey;
      if (modifier && event.key.toLowerCase() === "k") { event.preventDefault(); textareaRef.current?.focus(); }
      if (modifier && event.shiftKey && event.key.toLowerCase() === "n") { event.preventDefault(); createConversation(); }
      if (event.key === "?" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) setShowShortcuts(true);
    }
    window.addEventListener("keydown", globalKeys); return () => window.removeEventListener("keydown", globalKeys);
  }, [isStreaming]);

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (editingIndex !== null) resendEdited();
      else sendMessage();
    }
    if (event.key === "Escape" && isStreaming) stopGeneration();
  }

  async function attachTextFile(event) {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file) return;
    if (file.size > 1024 * 1024) { setError("Text attachments must be 1 MB or smaller."); return; }
    try { const text = await file.text(); setInput((current) => current + (current ? String.fromCharCode(10).repeat(2) : "") + `File: ${file.name}` + String.fromCharCode(10).repeat(2) + text); textareaRef.current?.focus(); }
    catch { setError("Could not read that text file."); }
  }

  function startSuggestion(prompt) {
    setInput(prompt);
    textareaRef.current?.focus();
  }

  return (
    <div className={`app-shell ${modelSettings.compact ? "compact-layout" : ""}`} data-theme={modelSettings.theme} style={{ "--message-size": `${modelSettings.fontSize || 13}px` }}>
      <header className="topbar">
        <a className="brand" href="/" aria-label="Local Chat home">
          <span className="brand-mark">✳</span>
          <span className="brand-copy"><strong>local chat</strong><small>YOUR PRIVATE AI SPACE</small></span>
        </a>
        <div className="topbar-actions">
          <button className="model-refresh" onClick={refreshModels} disabled={refreshingModels} title="Refresh installed Ollama models">{refreshingModels ? "Refreshing…" : "↻ Models"}</button>
          <button className="clear-button history-toggle" onClick={() => setSidebarOpen((open) => !open)} aria-expanded={sidebarOpen}>☷ History</button>
          <div className="runtime-pill"><span className={`status-dot ${isStreaming ? "busy" : ""}`} />{isStreaming ? "GENERATING" : runtimeOnline ? "OLLAMA ONLINE" : "OLLAMA OFFLINE"}</div>
          <label className="model-control"><span>MODEL</span><select value={conversations.find((chat) => chat.id === activeId)?.model || model} onChange={(event) => { setModel(event.target.value); setConversations((current) => current.map((chat) => chat.id === activeId ? { ...chat, model: event.target.value } : chat)); }} disabled={isStreaming} aria-label="Select model">{models.map((name) => <option key={name} value={name}>{name}</option>)}</select><small className="model-meta">{(() => { const detail = modelDetails.find((item) => item.name === (conversations.find((chat) => chat.id === activeId)?.model || model)); return detail ? `${(detail.size / 1073741824).toFixed(1)} GB` : "local"; })()}</small></label>
          <button className="clear-button" onClick={() => setShowSettings(true)}>⚙ Settings</button>
          <button className="clear-button" onClick={() => setShowClearConfirm(true)} disabled={!messages.length || isStreaming} title="Clear conversation"><span aria-hidden="true">↺</span><span className="clear-label">New chat</span></button>
        </div>
      </header>

      <div className="workspace">
        {sidebarOpen && <ConversationSidebar conversations={visibleConversations} activeId={activeId} onSelect={selectConversation} onNew={createConversation} onDelete={deleteConversation} onTogglePin={togglePin} onRename={renameConversation} search={historySearch} onSearch={setHistorySearch} sort={historySort} onSort={setHistorySort} onExport={exportActive} onExportJSON={exportActiveJSON} onImport={importChat} />}
        <main className={`chat-area ${messages.length ? "has-messages" : "is-empty"}`}>
          {messages.length === 0 ? (
            <section className="welcome">
              <div className="welcome-orbit"><span>✳</span></div>
              <p className="eyebrow">A LOCAL MODEL. YOUR RULES.</p>
              <h1>Ideas in.<br /><em>Clarity out.</em></h1>
              <p className="welcome-copy">A focused space to think, build, and figure things out.<br />Choose a prompt or start with your own.</p>
              <div className="suggestion-grid">{SUGGESTIONS.map((item) => <button className="suggestion-card" key={item.label} onClick={() => startSuggestion(item.prompt)}><span className="suggestion-icon">{item.icon}</span><span><strong>{item.label}</strong><small>Start a conversation</small></span><span className="suggestion-arrow">↗</span></button>)}</div>
            </section>
          ) : (
            <section className="conversation" aria-label="Conversation">
              <ConversationStats messages={messages} />
              {messages.map((message, index) => <MessageBubble key={index} {...message} onEdit={(content) => editMessage(index, content)} onDelete={() => deleteMessage(index)} onRegenerate={regenerate} isLast={index === messages.length - 1} />)}
              <div ref={bottomRef} />
            </section>
          )}
          {modelError && <div className="error-banner" role="status"><span>!</span><p>{modelError}</p><button onClick={() => setModelError("")}>×</button></div>}{error && <div className="error-banner" role="alert"><span>!</span><p>{error}</p><button onClick={() => setError("")} aria-label="Dismiss error">×</button><button onClick={() => { const lastUser = messages.map((message) => message.role).lastIndexOf("user"); if (lastUser >= 0) requestAnswer(messages.slice(0, lastUser + 1)); }}>Retry</button></div>}
        </main>
      </div>

      <footer className="composer-wrap">
        {editingIndex !== null && <div className="editing-note">Editing a message <button onClick={() => { setEditingIndex(null); setInput(""); }}>Cancel edit</button></div>}
        <div className="composer-tools"><span>QUICK PROMPTS</span>{PROMPT_TEMPLATES.map((item) => <button key={item.label} onClick={() => { setInput(item.prompt); textareaRef.current?.focus(); }}>{item.label}</button>)}<button onClick={() => setShowShortcuts(true)}>Keyboard shortcuts (?)</button></div>
        <div className="composer">
          <label className="attach-button" title="Attach a text file">＋<input type="file" accept=".txt,.md,.json,.csv,text/plain,text/markdown,application/json,text/csv" onChange={attachTextFile} /></label><span className="composer-mark" aria-hidden="true">›</span>
          <textarea ref={textareaRef} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} placeholder={editingIndex !== null ? "Edit your message…" : "Ask anything…"} rows={1} aria-label="Message" disabled={isStreaming} />
          {isStreaming ? <button className="send-button stop-button" onClick={stopGeneration} aria-label="Stop generation">■</button> : <button className="send-button" onClick={editingIndex !== null ? resendEdited : sendMessage} disabled={!input.trim()} aria-label={editingIndex !== null ? "Resend edited message" : "Send message"}><span>↑</span></button>}
        </div>
        <div className="composer-hint"><span>POWERED BY OLLAMA</span><span><kbd>ENTER</kbd> to send <i>·</i> <kbd>SHIFT + ENTER</kbd> for new line <i>·</i> <kbd>ESC</kbd> to stop</span></div>
      </footer>
      {showShortcuts && <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowShortcuts(false)}><section className="settings-panel" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title"><div className="settings-title"><h2 id="shortcuts-title">Keyboard shortcuts</h2><button onClick={() => setShowShortcuts(false)}>×</button></div>{SHORTCUTS.map((item) => <div className="shortcut-row" key={item.keys}><kbd>{item.keys}</kbd><span>{item.description}</span></div>)}</section></div>}{showSettings && <ModelSettings value={modelSettings} onChange={setModelSettings} onClose={() => setShowSettings(false)} />}{showClearConfirm && <ConfirmDialog title="Clear this conversation?" message="This removes the messages from this chat. Your other saved conversations will stay untouched." onCancel={() => setShowClearConfirm(false)} onConfirm={clearConversation} />}
    </div>
  );
}
