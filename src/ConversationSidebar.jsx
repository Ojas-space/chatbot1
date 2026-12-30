export default function ConversationSidebar({ conversations, activeId, onSelect, onNew, onDelete }) {
  return (
    <aside className="history-sidebar" aria-label="Conversation history">
      <div className="history-heading"><span>YOUR CHATS</span><button onClick={onNew}>＋ New</button></div>
      {conversations.length === 0 ? <p className="history-empty">Your saved chats will appear here.</p> : (
        <nav className="history-list">
          {conversations.map((chat) => (
            <div className={`history-item ${chat.id === activeId ? "active" : ""}`} key={chat.id}>
              <button className="history-select" onClick={() => onSelect(chat.id)}>
                <strong>{chat.title || "New conversation"}</strong>
                <small>{chat.messages.length} messages</small>
              </button>
              <button className="history-delete" onClick={() => onDelete(chat.id)} aria-label={`Delete ${chat.title || "conversation"}`}>×</button>
            </div>
          ))}
        </nav>
      )}
    </aside>
  );
}
