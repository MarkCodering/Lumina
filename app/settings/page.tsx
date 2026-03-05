"use client";

import { useState } from "react";
import { useApp } from "@/lib/store";
import { TTS_VOICES } from "@/lib/store";

export default function SettingsPage() {
  const { theme, fontSize, apiKey, anthropicKey, ttsVoice, setTheme, setFontSize, setApiKey, setAnthropicKey, setTtsVoice } = useApp();
  const [keyInput, setKeyInput] = useState(apiKey);
  const [anthropicInput, setAnthropicInput] = useState(anthropicKey);
  const [saved, setSaved] = useState(false);
  const [anthropicSaved, setAnthropicSaved] = useState(false);

  function saveKey() {
    setApiKey(keyInput);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function saveAnthropicKey() {
    setAnthropicKey(anthropicInput);
    setAnthropicSaved(true);
    setTimeout(() => setAnthropicSaved(false), 2000);
  }

  function toggleTheme() {
    setTheme(theme === "light" ? "dark" : "light");
  }

  return (
    <div className="space-y-12 max-w-2xl">
      <h2 className="serif text-5xl" style={{ color: "var(--text)" }}>
        Configuration
      </h2>

      <section className="space-y-6">
        {/* Theme Toggle */}
        <div className="card p-6 flex items-center justify-between">
          <div>
            <h4
              className="font-bold text-sm uppercase tracking-wider"
              style={{ color: "var(--text)" }}
            >
              Atmosphere
            </h4>
            <p className="text-xs mt-1" style={{ color: "var(--text-soft)" }}>
              Light or dark sanctuary theme.
            </p>
          </div>
          <button
            onClick={toggleTheme}
            className="w-12 h-6 rounded-full relative transition-colors"
            style={{ background: theme === "dark" ? "var(--accent)" : "var(--border)" }}
          >
            <div
              className="w-4 h-4 bg-white rounded-full absolute top-1 transition-transform"
              style={{
                left: "4px",
                transform: theme === "dark" ? "translateX(24px)" : "translateX(0)",
              }}
            />
          </button>
        </div>

        {/* Gemini API Key */}
        <div className="card p-6 space-y-4">
          <div>
            <h4
              className="font-bold text-sm uppercase tracking-wider"
              style={{ color: "var(--text)" }}
            >
              Gemini API Key
            </h4>
            <p className="text-xs mt-1" style={{ color: "var(--text-soft)" }}>
              Powers AI Insights and the audio reader (TTS).
            </p>
          </div>
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="AIza..."
            className="w-full px-4 py-3 rounded-xl outline-none text-sm font-mono"
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              color: "var(--text)",
            }}
          />
          <button onClick={saveKey} className="btn-prime w-full">
            {saved ? "Saved!" : "Apply Key"}
          </button>
        </div>

        {/* Anthropic API Key */}
        <div className="card p-6 space-y-4">
          <div>
            <h4
              className="font-bold text-sm uppercase tracking-wider"
              style={{ color: "var(--text)" }}
            >
              Anthropic API Key
            </h4>
            <p className="text-xs mt-1" style={{ color: "var(--text-soft)" }}>
              Used for AI text features when no Gemini key is set.
            </p>
          </div>
          <input
            type="password"
            value={anthropicInput}
            onChange={(e) => setAnthropicInput(e.target.value)}
            placeholder="sk-ant-..."
            className="w-full px-4 py-3 rounded-xl outline-none text-sm font-mono"
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              color: "var(--text)",
            }}
          />
          <button onClick={saveAnthropicKey} className="btn-prime w-full">
            {anthropicSaved ? "Saved!" : "Apply Key"}
          </button>
        </div>

        {/* Typography */}
        <div className="card p-6 space-y-6">
          <h4
            className="font-bold text-sm uppercase tracking-wider"
            style={{ color: "var(--text)" }}
          >
            Typography
          </h4>
          <div className="flex items-center justify-between">
            <button
              onClick={() => setFontSize(Math.max(14, fontSize - 2))}
              className="text-2xl hover:transition-colors"
              style={{ color: "var(--text)" }}
              onMouseOver={(e) => (e.currentTarget.style.color = "var(--accent)")}
              onMouseOut={(e) => (e.currentTarget.style.color = "var(--text)")}
            >
              A-
            </button>
            <span className="text-xs font-bold" style={{ color: "var(--text-soft)" }}>
              {fontSize}px
            </span>
            <button
              onClick={() => setFontSize(Math.min(36, fontSize + 2))}
              className="text-2xl hover:transition-colors"
              style={{ color: "var(--text)" }}
              onMouseOver={(e) => (e.currentTarget.style.color = "var(--accent)")}
              onMouseOut={(e) => (e.currentTarget.style.color = "var(--text)")}
            >
              A+
            </button>
          </div>
          <div
            className="serif text-center p-4 rounded-xl"
            style={{
              fontSize: `${fontSize}px`,
              color: "var(--text-soft)",
              background: "var(--bg)",
              border: "1px solid var(--border)",
              fontStyle: "italic",
            }}
          >
            In the beginning was the Word.
          </div>
        </div>

        {/* Voice Selector */}
        <div className="card p-6 space-y-4">
          <div>
            <h4
              className="font-bold text-sm uppercase tracking-wider"
              style={{ color: "var(--text)" }}
            >
              Reading Voice
            </h4>
            <p className="text-xs mt-1" style={{ color: "var(--text-soft)" }}>
              Voice used when reading Scripture aloud.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {TTS_VOICES.map((v) => (
              <button
                key={v.id}
                onClick={() => setTtsVoice(v.id)}
                className="flex items-center justify-between px-4 py-3 rounded-xl transition-all text-left"
                style={{
                  border: `1px solid ${ttsVoice === v.id ? "var(--accent)" : "var(--border)"}`,
                  background: ttsVoice === v.id ? "var(--accent-soft)" : "var(--bg)",
                }}
              >
                <div>
                  <p
                    className="text-sm font-semibold"
                    style={{ color: ttsVoice === v.id ? "var(--accent)" : "var(--text)" }}
                  >
                    {v.label}
                  </p>
                  <p className="text-[10px] mt-0.5" style={{ color: "var(--text-soft)" }}>
                    {v.description}
                  </p>
                </div>
                {ttsVoice === v.id && (
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    style={{ color: "var(--accent)" }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* About */}
        <div className="card p-6 space-y-2">
          <h4
            className="font-bold text-sm uppercase tracking-wider"
            style={{ color: "var(--text)" }}
          >
            About Lumina
          </h4>
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-soft)" }}>
            A premium digital sanctuary for Scripture reading, spiritual reflection, and
            AI-guided theological study. Built with Next.js and powered by the Gemini API.
          </p>
        </div>
      </section>
    </div>
  );
}
