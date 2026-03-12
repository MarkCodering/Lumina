"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { API_BIBLE, API_GETBIBLE, GETBIBLE_BOOK_NUMBERS, BOOKS } from "@/lib/store";
import { streamAI } from "@/lib/ai";

interface BibleVerse {
  book_id: string;
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}

interface BibleChapterResponse {
  verses: BibleVerse[];
}

interface GetBibleVerse {
  chapter: number;
  verse: number;
  name: string;
  text: string;
}

interface GetBibleChapterResponse {
  book: number;
  chapter: number;
  name: string;
  translation: string;
  verses: Record<string, GetBibleVerse>;
}

export default function BiblePage() {
  const { book, chapter, fontSize, bibleLanguage, apiKey, anthropicKey, openaiKey, provider, geminiModel, anthropicModel, openaiModel, ttsVoice, setBook, setChapter, setBibleLanguage, addReflection } = useApp();
  const [verses, setVerses] = useState<BibleVerse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVerses, setSelectedVerses] = useState<number[]>([]);
  const [showBookSelector, setShowBookSelector] = useState(false);
  const [showChapterSelector, setShowChapterSelector] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [explanationLoading, setExplanationLoading] = useState(false);
  const explanationRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const contentRef = useRef<HTMLDivElement>(null);

  const loadVerses = useCallback(async () => {
    setLoading(true);
    setSelectedVerses([]);
    setExplanation(null);
    try {
      if (bibleLanguage === "zh-TW") {
        const bookNum = GETBIBLE_BOOK_NUMBERS[book];
        if (!bookNum) {
          setVerses([]);
          return;
        }
        const res = await fetch(`${API_GETBIBLE}cunpts/${bookNum}/${chapter}.json`);
        const data: GetBibleChapterResponse = await res.json();
        const versesArr: BibleVerse[] = Object.values(data.verses || {}).map((v) => ({
          book_id: book.toLowerCase().replace(/\s/g, ""),
          book_name: book,
          chapter,
          verse: v.verse,
          text: v.text,
        }));
        setVerses(versesArr.sort((a, b) => a.verse - b.verse));
      } else {
        const res = await fetch(`${API_BIBLE}${encodeURIComponent(book)} ${chapter}?translation=web`);
        const data: BibleChapterResponse = await res.json();
        setVerses(data.verses || []);
      }
    } catch {
      setVerses([]);
    } finally {
      setLoading(false);
    }
  }, [book, chapter, bibleLanguage]);

  useEffect(() => {
    loadVerses();
  }, [loadVerses]);

  function toggleVerse(num: number) {
    setSelectedVerses((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
    setExplanation(null);
  }

  function clearSelection() {
    setSelectedVerses([]);
    setExplanation(null);
  }

  async function handleExplain() {
    if (!apiKey && !anthropicKey) {
      alert("API Key required. Please configure a Gemini or Anthropic key in Settings.");
      router.push("/settings");
      return;
    }
    const sorted = [...selectedVerses].sort((a, b) => a - b);
    const ref = `${book} ${chapter}:${sorted.join(", ")}`;
    const text = sorted.map((v) => verses.find((vv) => vv.verse === v)?.text || "").join(" ");

    setExplanationLoading(true);
    setExplanation("");

    setTimeout(() => {
      explanationRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);

    try {
      await streamAI(
        provider,
        apiKey,
        anthropicKey,
        openaiKey,
        `You are a scholarly biblical commentator. Explain ${ref} clearly and insightfully. Include: (1) a plain-language meaning, (2) historical and cultural context, (3) theological significance, and (4) one practical application for today. Verse text: "${text}". Be concise but rich — aim for 3-4 paragraphs. Do not use markdown headers or bullet points, write in flowing prose.`,
        (chunk) => {
          setExplanationLoading(false);
          setExplanation((prev) => (prev ?? "") + chunk);
        },
        undefined,
        { gemini: geminiModel, anthropic: anthropicModel, openai: openaiModel }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setExplanation(`Error: ${msg}`);
    } finally {
      setExplanationLoading(false);
    }
  }

  function handleAiInsight() {
    const sorted = [...selectedVerses].sort((a, b) => a - b);
    const ref = `${book} ${chapter}:${sorted.join(", ")}`;
    const text = sorted.map((v) => verses.find((vv) => vv.verse === v)?.text || "").join(" ");
    const prompt = `Provide deep theological and historical context for ${ref}. Verse text: "${text}". Keep it scholarly yet inspiring.`;
    sessionStorage.setItem("lumina_ai_prompt", prompt);
    router.push("/ai");
  }

  function handleJournal() {
    const sorted = [...selectedVerses].sort((a, b) => a - b);
    const ref = `${book} ${chapter}:${sorted.join(", ")}`;
    const note = window.prompt(`Reflect on ${ref}:`);
    if (note) {
      addReflection({ ref, text: note, date: new Date().toISOString() });
      clearSelection();
      router.push("/journal");
    }
  }

  function changeChapter(dir: number) {
    const next = Math.max(1, chapter + dir);
    setChapter(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function speakText() {
    if (!apiKey) {
      alert("A Gemini API Key is required for Audio. Please configure it in Settings.");
      router.push("/settings");
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis?.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = verses.map((v) => v.text).join(" ");
    setIsSpeaking(true);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Say with a calm, scholarly tone: ${text.substring(0, 3000)}` }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: ttsVoice } } },
            },
          }),
        }
      );
      const data = await res.json();
      const b64 = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (b64) playPCM(b64);
    } catch {
      alert("Audio engine error.");
    } finally {
      setIsSpeaking(false);
    }
  }

  function playPCM(b64: string) {
    const binary = atob(b64);
    const array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
    const wav = createWav(array.buffer, 24000);
    const blob = new Blob([wav], { type: "audio/wav" });
    const audio = new Audio(URL.createObjectURL(blob));
    audio.play();
    audio.onended = () => setIsSpeaking(false);
  }

  function createWav(buffer: ArrayBuffer, rate: number): ArrayBuffer {
    const out = new ArrayBuffer(44 + buffer.byteLength);
    const v = new DataView(out);
    const s = (o: number, str: string) => {
      for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i));
    };
    s(0, "RIFF"); v.setUint32(4, 32 + buffer.byteLength, true); s(8, "WAVE");
    s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true);
    v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, buffer.byteLength, true);
    new Uint8Array(out, 44).set(new Uint8Array(buffer));
    return out;
  }

  if (showBookSelector) {
    return (
      <div className="space-y-12 pb-32">
        <div className="flex items-center gap-6">
          <button onClick={() => setShowBookSelector(false)} className="nav-item">← Back</button>
          <h2 className="serif text-5xl" style={{ color: "var(--text)" }}>Books</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {BOOKS.map((b) => (
            <button
              key={b}
              onClick={() => { setBook(b); setChapter(1); setShowBookSelector(false); }}
              className="p-4 text-xs font-bold uppercase tracking-widest transition-all rounded-2xl"
              style={{
                border: "1px solid var(--border)",
                background: b === book ? "var(--accent)" : "var(--surface)",
                color: b === book ? "white" : "var(--text)",
              }}
            >
              {b}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (showChapterSelector) {
    return (
      <div className="space-y-12 pb-32">
        <div className="flex items-center gap-6">
          <button onClick={() => setShowChapterSelector(false)} className="nav-item">← Back</button>
          <h2 className="serif text-5xl" style={{ color: "var(--text)" }}>Chapters</h2>
        </div>
        <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
          {Array.from({ length: 50 }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => { setChapter(i + 1); setShowChapterSelector(false); }}
              className="p-6 text-xl transition-all serif rounded-2xl"
              style={{
                border: "1px solid var(--border)",
                background: chapter === i + 1 ? "var(--accent)" : "var(--surface)",
                color: chapter === i + 1 ? "white" : "var(--text)",
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const sortedSelected = [...selectedVerses].sort((a, b) => a - b);
  const selectedRef = selectedVerses.length > 0
    ? `${book} ${chapter}:${sortedSelected.join(", ")}`
    : "";

  return (
    <div className="space-y-8 pb-32">
      {/* Header Controls */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 sticky top-16 lg:top-4 py-4 z-30"
        style={{ backdropFilter: "blur(8px)" }}
      >
        <div className="flex items-center gap-4">
          <div>
            <button
              onClick={() => setShowBookSelector(true)}
              className="serif text-4xl font-semibold"
              style={{ color: "var(--text)" }}
            >
              {book} <span className="text-xs ml-2 opacity-30">▼</span>
            </button>
            <p className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: "var(--text-soft)" }}>
              {bibleLanguage === "zh-TW" ? "和合本（繁體）" : "World English Bible"}
            </p>
          </div>
          <button
            onClick={() => setShowChapterSelector(true)}
            className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest"
            style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
          >
            Ch. {chapter}
          </button>
        </div>
        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <div
            className="flex items-center rounded-full p-1"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <button
              onClick={() => setBibleLanguage("en")}
              className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all"
              style={{
                background: bibleLanguage === "en" ? "var(--accent)" : "transparent",
                color: bibleLanguage === "en" ? "white" : "var(--text-soft)",
              }}
            >
              EN
            </button>
            <button
              onClick={() => setBibleLanguage("zh-TW")}
              className="px-3 py-1 rounded-full text-[11px] font-bold transition-all"
              style={{
                background: bibleLanguage === "zh-TW" ? "var(--accent)" : "transparent",
                color: bibleLanguage === "zh-TW" ? "white" : "var(--text-soft)",
              }}
            >
              中文
            </button>
          </div>
          <button
            onClick={speakText}
            className="w-12 h-12 flex items-center justify-center rounded-full transition-colors"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              color: isSpeaking ? "var(--accent)" : "var(--text-soft)",
            }}
            title="Read aloud"
          >
            <svg className={`w-5 h-5 ${isSpeaking ? "animate-pulse" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Verse Selection Hint */}
      {!loading && verses.length > 0 && selectedVerses.length === 0 && (
        <p className="text-[10px] uppercase tracking-widest" style={{ color: "var(--text-soft)" }}>
          Tap verses to select · then Explain, Insight, or Reflect
        </p>
      )}

      {/* Bible Content */}
      <div
        ref={contentRef}
        className="serif verse-container"
        style={{ fontSize: `${fontSize}px`, color: "var(--text)" }}
      >
        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="loader-ring" />
          </div>
        ) : verses.length === 0 ? (
          <p style={{ color: "var(--accent)" }}>
            {bibleLanguage === "zh-TW" && !GETBIBLE_BOOK_NUMBERS[book]
              ? "此書卷在中文和合本中不包含（次經）。"
              : "Scriptures could not be unrolled."}
          </p>
        ) : (
          verses.map((v) => (
            <span
              key={v.verse}
              className={`verse-item ${selectedVerses.includes(v.verse) ? "selected" : ""}`}
              onClick={() => toggleVerse(v.verse)}
            >
              <span className="verse-num">{v.verse}</span>
              {v.text}
            </span>
          ))
        )}
      </div>

      {/* Inline Explanation Panel */}
      {(explanationLoading || explanation) && (
        <div ref={explanationRef} className="card p-8 space-y-5 page-transition">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-1 h-10 rounded-full"
                style={{ background: "var(--accent)" }}
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                  Explanation
                </p>
                <p className="text-xs font-semibold mt-0.5" style={{ color: "var(--text-soft)" }}>
                  {selectedRef}
                </p>
              </div>
            </div>
            <button
              onClick={() => setExplanation(null)}
              className="w-8 h-8 flex items-center justify-center rounded-full"
              style={{ background: "var(--bg)", color: "var(--text-soft)" }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {explanationLoading ? (
            <div className="flex items-center gap-3 py-4">
              <div className="loader-ring" />
              <span className="text-sm" style={{ color: "var(--text-soft)" }}>
                Searching the scrolls...
              </span>
            </div>
          ) : (
            <div
              className="serif text-lg leading-relaxed"
              style={{ color: "var(--text)", whiteSpace: "pre-wrap" }}
            >
              {explanation}
              {explanationLoading === false && explanation && (
                <span
                  className="inline-block w-0.5 h-5 ml-0.5 align-middle animate-pulse"
                  style={{ background: "var(--accent)" }}
                />
              )}
            </div>
          )}

          {explanation && !explanationLoading && (
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleJournal}
                className="text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full transition-colors"
                style={{
                  background: "var(--accent-soft)",
                  color: "var(--accent)",
                  border: "1px solid var(--accent)",
                }}
              >
                Save to Journal
              </button>
              <button
                onClick={handleAiInsight}
                className="text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full transition-colors"
                style={{ border: "1px solid var(--border)", color: "var(--text-soft)" }}
              >
                Deep Study →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Floating Action Bar */}
      {selectedVerses.length > 0 && (
        <div className="fixed bottom-24 lg:bottom-12 left-1/2 -translate-x-1/2 z-50">
          <div
            className="px-5 py-3 rounded-full flex items-center gap-5 shadow-2xl"
            style={{ background: "#1c1917", color: "white" }}
          >
            <span
              className="text-[10px] font-bold uppercase tracking-widest pr-5"
              style={{ borderRight: "1px solid #44403c" }}
            >
              {selectedVerses.length} Verse{selectedVerses.length > 1 ? "s" : ""}
            </span>
            <button
              onClick={handleExplain}
              disabled={explanationLoading}
              className="text-xs font-bold transition-colors"
              style={{ color: explanationLoading ? "#a8a29e" : "#c4b49a" }}
            >
              {explanationLoading ? "..." : "Explain"}
            </button>
            <button onClick={handleAiInsight} className="text-xs font-bold hover:text-stone-300">
              Insight
            </button>
            <button onClick={handleJournal} className="text-xs font-bold hover:text-stone-300">
              Reflect
            </button>
            <button onClick={clearSelection} style={{ color: "#78716c" }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Chapter Navigation Footer */}
      <footer
        className="flex justify-between items-center py-10 mt-10"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <button onClick={() => changeChapter(-1)} className="nav-item">Previous</button>
        <button onClick={() => changeChapter(1)} className="btn-prime">Next Chapter</button>
      </footer>
    </div>
  );
}
