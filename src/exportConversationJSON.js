export function exportConversationJSON(chat) {
  return JSON.stringify({
    version: 1,
    exportedAt: new Date().toISOString(),
    title: chat.title || "Conversation",
    messages: (chat.messages || []).map(({ role, content, createdAt }) => ({ role, content, createdAt })),
  }, null, 2);
}
