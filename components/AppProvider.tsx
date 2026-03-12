"use client";

import { useState, useEffect, ReactNode } from "react";
import { AppContext, defaultState, Reflection, TTSVoiceId, AIProvider } from "@/lib/store";
import { storeSetSync } from "@/lib/storage";

export default function AppProvider({ children }: { children: ReactNode }) {
  const [book, setBookState] = useState(defaultState.book);
  const [chapter, setChapterState] = useState(defaultState.chapter);
  const [translation] = useState(defaultState.translation);
  const [theme, setThemeState] = useState<"light" | "dark">(defaultState.theme);
  const [fontSize, setFontSizeState] = useState(defaultState.fontSize);
  const [apiKey, setApiKeyState] = useState(defaultState.apiKey);
  const [anthropicKey, setAnthropicKeyState] = useState(defaultState.anthropicKey);
  const [openaiKey, setOpenaiKeyState] = useState(defaultState.openaiKey);
  const [provider, setProviderState] = useState<AIProvider>(defaultState.provider);
  const [geminiModel, setGeminiModelState] = useState(defaultState.geminiModel);
  const [anthropicModel, setAnthropicModelState] = useState(defaultState.anthropicModel);
  const [openaiModel, setOpenaiModelState] = useState(defaultState.openaiModel);
  const [ttsVoice, setTtsVoiceState] = useState<TTSVoiceId>(defaultState.ttsVoice);
  const [reflections, setReflections] = useState<Reflection[]>(defaultState.reflections);
  const [bibleLanguage, setBibleLanguageState] = useState<"en" | "zh-TW">(defaultState.bibleLanguage);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const savedTheme = (localStorage.getItem("lumina_theme") || "light") as "light" | "dark";
    const savedKey = localStorage.getItem("lumina_api_key") || "";
    const savedAnthropicKey = localStorage.getItem("lumina_anthropic_key") || "";
    const savedOpenaiKey = localStorage.getItem("lumina_openai_key") || "";
    const savedProvider = (localStorage.getItem("lumina_provider") || "gemini") as AIProvider;
    const savedGeminiModel = localStorage.getItem("lumina_gemini_model") || defaultState.geminiModel;
    const savedAnthropicModel = localStorage.getItem("lumina_anthropic_model") || defaultState.anthropicModel;
    const savedOpenaiModel = localStorage.getItem("lumina_openai_model") || defaultState.openaiModel;
    const savedRefs: Reflection[] = JSON.parse(localStorage.getItem("lumina_reflections_v2") || "[]");
    const savedBook = localStorage.getItem("lumina_book") || "John";
    const savedChapter = parseInt(localStorage.getItem("lumina_chapter") || "1", 10);
    const savedFontSize = parseInt(localStorage.getItem("lumina_font_size") || "22", 10);
    const savedVoice = (localStorage.getItem("lumina_tts_voice") || "Kore") as TTSVoiceId;
    const savedBibleLang = (localStorage.getItem("lumina_bible_lang") || "en") as "en" | "zh-TW";

    setThemeState(savedTheme);
    setApiKeyState(savedKey);
    setAnthropicKeyState(savedAnthropicKey);
    setOpenaiKeyState(savedOpenaiKey);
    setProviderState(savedProvider);
    setGeminiModelState(savedGeminiModel);
    setAnthropicModelState(savedAnthropicModel);
    setOpenaiModelState(savedOpenaiModel);
    setReflections(savedRefs);
    setBookState(savedBook);
    setChapterState(savedChapter);
    setFontSizeState(savedFontSize);
    setTtsVoiceState(savedVoice);
    setBibleLanguageState(savedBibleLang);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme, hydrated]);

  const setBook = (b: string) => {
    setBookState(b);
    storeSetSync("lumina_book", b);
  };

  const setChapter = (c: number) => {
    setChapterState(c);
    storeSetSync("lumina_chapter", String(c));
  };

  const setTranslation = () => {};

  const setBibleLanguage = (lang: "en" | "zh-TW") => {
    setBibleLanguageState(lang);
    storeSetSync("lumina_bible_lang", lang);
  };

  const setTheme = (t: "light" | "dark") => {
    setThemeState(t);
    storeSetSync("lumina_theme", t);
    document.documentElement.classList.toggle("dark", t === "dark");
  };

  const setFontSize = (s: number) => {
    setFontSizeState(s);
    storeSetSync("lumina_font_size", String(s));
  };

  const setApiKey = (k: string) => {
    setApiKeyState(k);
    storeSetSync("lumina_api_key", k);
  };

  const setAnthropicKey = (k: string) => {
    setAnthropicKeyState(k);
    storeSetSync("lumina_anthropic_key", k);
  };

  const setOpenaiKey = (k: string) => {
    setOpenaiKeyState(k);
    storeSetSync("lumina_openai_key", k);
  };

  const setProvider = (p: AIProvider) => {
    setProviderState(p);
    storeSetSync("lumina_provider", p);
  };

  const setGeminiModel = (m: string) => {
    setGeminiModelState(m);
    storeSetSync("lumina_gemini_model", m);
  };

  const setAnthropicModel = (m: string) => {
    setAnthropicModelState(m);
    storeSetSync("lumina_anthropic_model", m);
  };

  const setOpenaiModel = (m: string) => {
    setOpenaiModelState(m);
    storeSetSync("lumina_openai_model", m);
  };

  const setTtsVoice = (v: TTSVoiceId) => {
    setTtsVoiceState(v);
    storeSetSync("lumina_tts_voice", v);
  };

  const addReflection = (r: Reflection) => {
    const updated = [r, ...reflections];
    setReflections(updated);
    storeSetSync("lumina_reflections_v2", JSON.stringify(updated));
  };

  const deleteReflection = (idx: number) => {
    const updated = reflections.filter((_, i) => i !== idx);
    setReflections(updated);
    storeSetSync("lumina_reflections_v2", JSON.stringify(updated));
  };

  if (!hydrated) return null;

  return (
    <AppContext.Provider
      value={{
        book, chapter, translation, bibleLanguage, theme, fontSize,
        apiKey, anthropicKey, openaiKey, provider,
        geminiModel, anthropicModel, openaiModel,
        ttsVoice, reflections,
        setBook, setChapter, setTranslation, setBibleLanguage, setTheme, setFontSize,
        setApiKey, setAnthropicKey, setOpenaiKey, setProvider,
        setGeminiModel, setAnthropicModel, setOpenaiModel,
        setTtsVoice, addReflection, deleteReflection,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
