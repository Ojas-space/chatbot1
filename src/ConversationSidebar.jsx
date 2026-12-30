export default function ConversationSidebar({ conversations, activeId, onSelect, onNew, onDelete, onTogglePin, onRename, search, onSearch, sort, onSort, onExport, onExportJSON, onImport }) {
  return (
    <aside className="history-sidebar" aria-label="Conversation history">
      <div className="history-heading"><span>YOUR CHATS</span><button onClick={onNew}>＋ New</button></div>
      <input className="history-search" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search conversations…" aria-label="Search conversations" />
      <div className="history-tools"><button onClick={onExport}>Export MD</button><button onClick={onExportJSON}>Export JSON</button><label>Import JSON<input type="file" accept=".json,application/json" onChange={onImport} /></label></div>
      <select className="history-sort" value={sort} onChange={(event) => onSort(event.target.value)} aria-label="Sort conversations"><option value="recent">Recently updated</option><option value="oldest">Oldest first</option><option value="alpha">Alphabetical</option></select>
      {conversations.length === 0 ? <p className="history-empty">Your saved chats will appear here.</p> : (
        <nav className="history-list">
          {conversations.map((chat) => (
            <div className={`history-item ${chat.id === activeId ? "active" : ""}`} key={chat.id}>
              <button className="history-select" onClick={() => onSelect(chat.id)}>
                <strong>{chat.pinned ? "★ " : ""}{chat.title || "New conversation"}</strong>
                <small>{chat.messages.length} messages</small>
              </button>
              <button className="history-rename" onClick={() => onRename(chat.id)} aria-label={`Rename ${chat.title || "conversation"}`}>✎</button>
              <button className="history-pin" onClick={() => onTogglePin(chat.id)} aria-label={chat.pinned ? "Unpin conversation" : "Pin conversation"}>{chat.pinned ? "★" : "☆"}</button>
              <button className="history-delete" onClick={() => onDelete(chat.id)} aria-label={`Delete ${chat.title || "conversation"}`}>×</button>
            </div>
          ))}
        </nav>
      )}
    </aside>
  );
}
