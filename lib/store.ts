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

export interface AppState {
  book: string;
  chapter: number;
  translation: string;
  theme: "light" | "dark";
  fontSize: number;
  apiKey: string;
  anthropicKey: string;
  ttsVoice: TTSVoiceId;
  reflections: Reflection[];
}

export const defaultState: AppState = {
  book: "John",
  chapter: 1,
  translation: "web",
  theme: "light",
  fontSize: 22,
  apiKey: "",
  anthropicKey: "",
  ttsVoice: "Kore",
  reflections: [],
};

export const API_BIBLE = "https://bible-api.com/";
export const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
// gemini-2.0-flash: fast production model, ideal for all text generation
export const GEMINI_MODEL = "gemini-2.0-flash";
// Legacy non-streaming endpoint kept for TTS (audio, not text)
export const API_GEMINI = `${GEMINI_BASE}/${GEMINI_MODEL}:generateContent`;

export interface AppContextValue extends AppState {
  setBook: (book: string) => void;
  setChapter: (chapter: number) => void;
  setTranslation: (t: string) => void;
  setTheme: (t: "light" | "dark") => void;
  setFontSize: (s: number) => void;
  setApiKey: (k: string) => void;
  setAnthropicKey: (k: string) => void;
  setTtsVoice: (v: TTSVoiceId) => void;
  addReflection: (r: Reflection) => void;
  deleteReflection: (idx: number) => void;
}

export const AppContext = createContext<AppContextValue>({
  ...defaultState,
  setBook: () => {},
  setChapter: () => {},
  setTranslation: () => {},
  setTheme: () => {},
  setFontSize: () => {},
  setApiKey: () => {},
  setAnthropicKey: () => {},
  setTtsVoice: () => {},
  addReflection: () => {},
  deleteReflection: () => {},
});

export function useApp() {
  return useContext(AppContext);
}
