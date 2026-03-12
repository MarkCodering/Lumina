"use client";

import { createContext, useContext } from "react";

export const BOOKS = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy",
  "Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel",
  "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles",
  "Ezra", "Nehemiah", "Esther", "Job", "Psalms", "Proverbs",
  "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah",
  "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah",
  "Haggai", "Zechariah", "Malachi",
  // Deuterocanonical / Apocrypha
  "Tobit", "Judith", "1 Maccabees", "2 Maccabees",
  "Wisdom of Solomon", "Sirach", "Baruch",
  "Matthew", "Mark", "Luke", "John", "Acts", "Romans",
  "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians",
  "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians",
  "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews",
  "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John",
  "Jude", "Revelation",
];

export interface Reflection {
  ref: string;
  text: string;
  date: string;
}

export const TTS_VOICES = [
  { id: "Kore",    label: "Kore",    description: "Clear · Feminine" },
  { id: "Aoede",   label: "Aoede",   description: "Warm · Feminine" },
  { id: "Zephyr",  label: "Zephyr",  description: "Soft · Feminine" },
  { id: "Charon",  label: "Charon",  description: "Deep · Masculine" },
  { id: "Fenrir",  label: "Fenrir",  description: "Clear · Masculine" },
  { id: "Puck",    label: "Puck",    description: "Expressive · Masculine" },
  { id: "Orbit",   label: "Orbit",   description: "Neutral · Calm" },
] as const;

export type TTSVoiceId = (typeof TTS_VOICES)[number]["id"];

export type AIProvider = "gemini" | "anthropic" | "openai";

export const PROVIDER_MODELS = {
  gemini: [
    { id: "gemini-3.0-flash",              label: "Gemini 3.0 Flash",      description: "Latest · Fastest" },
    { id: "gemini-3.0-pro",                label: "Gemini 3.0 Pro",        description: "Latest · Most capable" },
    { id: "gemini-2.5-pro-preview-05-06",  label: "Gemini 2.5 Pro",        description: "Thinking · Powerful" },
    { id: "gemini-2.5-flash-preview-04-17",label: "Gemini 2.5 Flash",      description: "Thinking · Fast" },
    { id: "gemini-2.0-flash",              label: "Gemini 2.0 Flash",      description: "Stable · Recommended" },
  ],
  anthropic: [
    { id: "claude-opus-4-6",           label: "Claude Opus 4.6",   description: "Most capable" },
    { id: "claude-sonnet-4-6",         label: "Claude Sonnet 4.6", description: "Balanced · Powerful" },
    { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5",  description: "Fast · Affordable" },
  ],
  openai: [
    { id: "gpt-5",       label: "GPT-5",       description: "Latest · Most capable" },
    { id: "gpt-4o",      label: "GPT-4o",      description: "Powerful · Multimodal" },
    { id: "gpt-4o-mini", label: "GPT-4o Mini", description: "Fast · Affordable" },
  ],
} as const;

export interface AppState {
  book: string;
  chapter: number;
  translation: string;
  bibleLanguage: "en" | "zh-TW";
  theme: "light" | "dark";
  fontSize: number;
  apiKey: string;
  anthropicKey: string;
  openaiKey: string;
  provider: AIProvider;
  geminiModel: string;
  anthropicModel: string;
  openaiModel: string;
  ttsVoice: TTSVoiceId;
  reflections: Reflection[];
}

export const defaultState: AppState = {
  book: "John",
  chapter: 1,
  translation: "web",
  bibleLanguage: "en",
  theme: "light",
  fontSize: 22,
  apiKey: "",
  anthropicKey: "",
  openaiKey: "",
  provider: "gemini",
  geminiModel: "gemini-3.0-flash",
  anthropicModel: "claude-opus-4-6",
  openaiModel: "gpt-5",
  ttsVoice: "Kore",
  reflections: [],
};

export const API_BIBLE = "https://bible-api.com/";
export const API_GETBIBLE = "https://getbible.net/v2/";
export const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// Maps canonical book names to getbible.net book numbers (1–66, Protestant canon)
export const GETBIBLE_BOOK_NUMBERS: Record<string, number> = {
  "Genesis": 1, "Exodus": 2, "Leviticus": 3, "Numbers": 4, "Deuteronomy": 5,
  "Joshua": 6, "Judges": 7, "Ruth": 8, "1 Samuel": 9, "2 Samuel": 10,
  "1 Kings": 11, "2 Kings": 12, "1 Chronicles": 13, "2 Chronicles": 14,
  "Ezra": 15, "Nehemiah": 16, "Esther": 17, "Job": 18, "Psalms": 19, "Proverbs": 20,
  "Ecclesiastes": 21, "Song of Solomon": 22, "Isaiah": 23, "Jeremiah": 24,
  "Lamentations": 25, "Ezekiel": 26, "Daniel": 27, "Hosea": 28, "Joel": 29,
  "Amos": 30, "Obadiah": 31, "Jonah": 32, "Micah": 33, "Nahum": 34,
  "Habakkuk": 35, "Zephaniah": 36, "Haggai": 37, "Zechariah": 38, "Malachi": 39,
  "Matthew": 40, "Mark": 41, "Luke": 42, "John": 43, "Acts": 44, "Romans": 45,
  "1 Corinthians": 46, "2 Corinthians": 47, "Galatians": 48, "Ephesians": 49,
  "Philippians": 50, "Colossians": 51, "1 Thessalonians": 52, "2 Thessalonians": 53,
  "1 Timothy": 54, "2 Timothy": 55, "Titus": 56, "Philemon": 57, "Hebrews": 58,
  "James": 59, "1 Peter": 60, "2 Peter": 61, "1 John": 62, "2 John": 63,
  "3 John": 64, "Jude": 65, "Revelation": 66,
};
// Legacy non-streaming endpoint kept for TTS (audio, not text) — uses fixed model
export const GEMINI_TTS_MODEL = "gemini-2.0-flash";
export const API_GEMINI = `${GEMINI_BASE}/${GEMINI_TTS_MODEL}:generateContent`;

export interface AppContextValue extends AppState {
  setBook: (book: string) => void;
  setChapter: (chapter: number) => void;
  setTranslation: (t: string) => void;
  setBibleLanguage: (lang: "en" | "zh-TW") => void;
  setTheme: (t: "light" | "dark") => void;
  setFontSize: (s: number) => void;
  setApiKey: (k: string) => void;
  setAnthropicKey: (k: string) => void;
  setOpenaiKey: (k: string) => void;
  setProvider: (p: AIProvider) => void;
  setGeminiModel: (m: string) => void;
  setAnthropicModel: (m: string) => void;
  setOpenaiModel: (m: string) => void;
  setTtsVoice: (v: TTSVoiceId) => void;
  addReflection: (r: Reflection) => void;
  deleteReflection: (idx: number) => void;
}

export const AppContext = createContext<AppContextValue>({
  ...defaultState,
  setBook: () => {},
  setChapter: () => {},
  setTranslation: () => {},
  setBibleLanguage: () => {},
  setTheme: () => {},
  setFontSize: () => {},
  setApiKey: () => {},
  setAnthropicKey: () => {},
  setOpenaiKey: () => {},
  setProvider: () => {},
  setGeminiModel: () => {},
  setAnthropicModel: () => {},
  setOpenaiModel: () => {},
  setTtsVoice: () => {},
  addReflection: () => {},
  deleteReflection: () => {},
});

export function useApp() {
  return useContext(AppContext);
}
