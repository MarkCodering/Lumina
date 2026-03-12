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
// Traditional Chinese Bible: bible.fhl.net (和合本繁體), uses Chinese book abbreviations
export const API_ZH_BIBLE = "https://bible.fhl.net/json/qb.php";
export const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// Maps canonical book names to Traditional Chinese abbreviations used by bible.fhl.net (和合本繁體)
export const ZH_BOOK_ABBR: Record<string, string> = {
  "Genesis": "創", "Exodus": "出", "Leviticus": "利", "Numbers": "民", "Deuteronomy": "申",
  "Joshua": "書", "Judges": "士", "Ruth": "得", "1 Samuel": "撒上", "2 Samuel": "撒下",
  "1 Kings": "王上", "2 Kings": "王下", "1 Chronicles": "代上", "2 Chronicles": "代下",
  "Ezra": "拉", "Nehemiah": "尼", "Esther": "斯", "Job": "伯", "Psalms": "詩", "Proverbs": "箴",
  "Ecclesiastes": "傳", "Song of Solomon": "歌", "Isaiah": "賽", "Jeremiah": "耶",
  "Lamentations": "哀", "Ezekiel": "結", "Daniel": "但", "Hosea": "何", "Joel": "珥",
  "Amos": "摩", "Obadiah": "俄", "Jonah": "拿", "Micah": "彌", "Nahum": "鴻",
  "Habakkuk": "哈", "Zephaniah": "番", "Haggai": "該", "Zechariah": "亞", "Malachi": "瑪",
  "Matthew": "太", "Mark": "可", "Luke": "路", "John": "約", "Acts": "徒", "Romans": "羅",
  "1 Corinthians": "林前", "2 Corinthians": "林後", "Galatians": "加", "Ephesians": "弗",
  "Philippians": "腓", "Colossians": "西", "1 Thessalonians": "帖前", "2 Thessalonians": "帖後",
  "1 Timothy": "提前", "2 Timothy": "提後", "Titus": "多", "Philemon": "門", "Hebrews": "來",
  "James": "雅", "1 Peter": "彼前", "2 Peter": "彼後", "1 John": "約壹", "2 John": "約貳",
  "3 John": "約參", "Jude": "猶", "Revelation": "啟",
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
