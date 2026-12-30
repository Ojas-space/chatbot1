export function exportConversation(chat) {
  const lines = [`# ${chat.title || "Conversation"}`, ""];
  for (const message of chat.messages || []) {
    lines.push(`## ${message.role === "user" ? "You" : "Assistant"}`, "", message.content || "", "");
  }
  return lines.join("\n");
}
