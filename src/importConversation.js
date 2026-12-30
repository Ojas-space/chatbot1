export function validateConversationImport(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("The file must contain a conversation object.");
  if (!Array.isArray(value.messages)) throw new Error("Conversation messages are missing.");
  if (value.messages.length > 5000) throw new Error("This conversation has too many messages to import.");
  if (JSON.stringify(value).length > 5_000_000) throw new Error("The conversation file is larger than the 5 MB import limit.");
  const messages = value.messages.map((message, index) => {
    if (!message || !["user", "assistant", "system"].includes(message.role) || typeof message.content !== "string" || message.content.length > 500_000) {
      throw new Error(`Message ${index + 1} is invalid.`);
    }
    return { role: message.role, content: message.content, createdAt: typeof message.createdAt === "string" ? message.createdAt : new Date().toISOString() };
  });
  return { id: crypto.randomUUID?.() || `import-${Date.now()}`, title: typeof value.title === "string" ? value.title.slice(0, 80) : "Imported conversation", messages, updatedAt: new Date().toISOString(), pinned: false };
}
