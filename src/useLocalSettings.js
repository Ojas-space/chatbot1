import { useEffect, useState } from "react";

const KEY = "local-chat.settings.v1";
const DEFAULTS = { systemPrompt: "", temperature: 0.7, context: 4096, theme: "dark", fontSize: 13, compact: false };

export function useLocalSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      return { ...DEFAULTS, ...(saved && typeof saved === "object" ? saved : {}) };
    } catch { return DEFAULTS; }
  });
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* Keep settings active for this session. */ }
  }, [settings]);
  return [settings, setSettings];
}
