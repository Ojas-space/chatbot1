import { useState } from "react";

export default function ModelSettings({ value, onChange, onClose }) {
  const [systemPrompt, setSystemPrompt] = useState(value.systemPrompt || "");
  const [temperature, setTemperature] = useState(value.temperature ?? 0.7);
  const [context, setContext] = useState(value.context ?? 4096);
  const [theme, setTheme] = useState(value.theme || "dark");
  const [fontSize, setFontSize] = useState(value.fontSize ?? 13);
  const [compact, setCompact] = useState(Boolean(value.compact));
  return <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="settings-title"><h2 id="settings-title">Model settings</h2><button onClick={onClose} aria-label="Close settings">×</button></div>
      <label className="setting-field">System prompt<textarea value={systemPrompt} onChange={(event) => setSystemPrompt(event.target.value)} rows={4} placeholder="Set how the assistant should behave…" /></label>
      <label className="setting-field">Temperature: {temperature.toFixed(1)}<input type="range" min="0" max="2" step="0.1" value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} /></label>
      <label className="setting-field">Context window<select value={context} onChange={(event) => setContext(Number(event.target.value))}><option value="2048">2K tokens</option><option value="4096">4K tokens</option><option value="8192">8K tokens</option><option value="16384">16K tokens</option><option value="32768">32K tokens</option></select></label>
      <label className="setting-field">Theme<select value={theme} onChange={(event) => setTheme(event.target.value)}><option value="dark">Olive dark</option><option value="midnight">Midnight</option><option value="light">Paper light</option></select></label>
      <label className="setting-field">Message text size<select value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))}><option value="12">Small</option><option value="13">Default</option><option value="15">Large</option><option value="17">Extra large</option></select></label>
      <label className="setting-check"><input type="checkbox" checked={compact} onChange={(event) => setCompact(event.target.checked)} /> Compact chat spacing</label>
      <p className="settings-note">Larger context windows may use more memory.</p>
      <div className="settings-actions"><button onClick={onClose}>Cancel</button><button className="settings-save" onClick={() => { onChange({ systemPrompt, temperature, context, theme, fontSize, compact }); onClose(); }}>Save settings</button></div>
    </section>
  </div>;
}
