export default function ConversationStats({ messages }) {
  const userMessages = messages.filter((message) => message.role === "user").length;
  const characters = messages.reduce((total, message) => total + message.content.length, 0);
  return (
    <div className="conversation-stats" aria-label="Conversation statistics">
      <span>{messages.length} messages</span>
      <span>{userMessages} prompts</span>
      <span>{characters.toLocaleString()} characters</span>
    </div>
  );
}
