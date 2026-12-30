import { useEffect, useState } from "react";

const STORAGE_KEY = "local-chat.conversations.v1";

function readConversations() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((item) =>
      item && typeof item.id === "string" && Array.isArray(item.messages)
    ) : [];
  } catch {
    return [];
  }
}

export function useConversations() {
  const [conversations, setConversations] = useState(readConversations);
  const [activeId, setActiveId] = useState(() => {
    const initial = readConversations();
    return initial[0]?.id ?? "default";
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // Storage may be disabled or full; the current chat remains usable in memory.
    }
  }, [conversations]);

  return { conversations, setConversations, activeId, setActiveId };
}
