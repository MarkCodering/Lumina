"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { BOOKS } from "@/lib/store";
import { streamAI } from "@/lib/ai";

type Tool = "prayer" | "guide" | "study";

type PrayerType = "morning" | "evening" | "gratitude" | "intercession" | "confession" | "praise";

const PRAYER_TYPES: { id: PrayerType; label: string; description: string }[] = [
  { id: "morning",      label: "Morning",      description: "Start the day with intention" },
  { id: "evening",      label: "Evening",      description: "Reflection and rest" },
  { id: "gratitude",    label: "Gratitude",    description: "Thankfulness from the heart" },
  { id: "intercession", label: "Intercession", description: "Praying on behalf of others" },
  { id: "confession",   label: "Confession",   description: "Honest and repentant" },
  { id: "praise",       label: "Praise",       description: "Exaltation of the Most High" },
];

const GUIDE_DURATIONS = [
  { days: 7,  label: "7 Days" },
  { days: 14, label: "14 Days" },
  { days: 30, label: "30 Days" },
];

export default function AIPage() {
  const { apiKey, anthropicKey, openaiKey, provider, geminiModel, anthropicModel, openaiModel } = useApp();
  const [activeTool, setActiveTool] = useState<Tool>("prayer");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const hasRun = useRef(false);

  // Prayer state
  const [prayerType, setPrayerType] = useState<PrayerType>("morning");
  const [prayerIntention, setPrayerIntention] = useState("");
  const [prayerResult, setPrayerResult] = useState("");

  // Reading Guide state
  const [guideBook, setGuideBook] = useState("John");
  const [guideDays, setGuideDays] = useState(7);
  const [guideFocus, setGuideFocus] = useState("");
  const [guideResult, setGuideResult] = useState("");

  // Study state
  const [studyInput, setStudyInput] = useState("");
  const [studyResult, setStudyResult] = useState("");

  useEffect(() => {
    if (hasRun.current) return;
    const preloaded = sessionStorage.getItem("lumina_ai_prompt");
    if (preloaded) {
      sessionStorage.removeItem("lumina_ai_prompt");
      setStudyInput(preloaded);
      setActiveTool("study");
      hasRun.current = true;
      runWithPrompt(preloaded, "study");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runWithPrompt(prompt: string, tool: Tool) {
    const activeKey = provider === "gemini" ? apiKey : provider === "anthropic" ? anthropicKey : openaiKey;
    if (!activeKey) {
      alert(`${provider.charAt(0).toUpperCase() + provider.slice(1)} API key required. Configure it in Settings.`);
      router.push("/settings");
      return;
    }
    setLoading(true);
    if (tool === "prayer") setPrayerResult("");
    if (tool === "guide") setGuideResult("");
    if (tool === "study") setStudyResult("");

    const setter =
      tool === "prayer" ? setPrayerResult :
      tool === "guide"  ? setGuideResult  :
                          setStudyResult;

    try {
      await streamAI(
        provider,
        apiKey,
        anthropicKey,
        openaiKey,
        prompt,
        (chunk) => {
          setLoading(false);
          setter((prev) => prev + chunk);
        },
        undefined,
        { gemini: geminiModel, anthropic: anthropicModel, openai: openaiModel }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      alert(`AI error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  function runPrayer() {
    const typeLabel = PRAYER_TYPES.find((p) => p.id === prayerType)?.label || prayerType;
    const intentionClause = prayerIntention.trim()
      ? ` The specific intention or context is: "${prayerIntention}".`
      : "";
    const prompt = `Write a heartfelt, beautifully crafted ${typeLabel} prayer.${intentionClause} Ground it in Scripture. Use poetic, reverent language rooted in the Psalms and New Testament tradition. Structure it naturally — address, adoration, petition, surrender. About 150–200 words.`;
    runWithPrompt(prompt, "prayer");
  }

  function runGuide() {
    const focusClause = guideFocus.trim()
      ? ` The reader wants to focus on: "${guideFocus}".`
      : "";
    const prompt = `Create a structured ${guideDays}-day Bible reading guide for the book of ${guideBook}.${focusClause}

Format each day clearly like this:
**Day N — [Title]**
Reading: [passage reference]
Key Verse: [one verse]
Reflection: [2–3 sentence prompt to guide personal reflection]

Cover the book meaningfully across ${guideDays} days. Be pastoral, scholarly, and encouraging. After the daily plan, add a short "How to Use This Guide" section.`;
    runWithPrompt(prompt, "guide");
  }

  function runStudy() {
    runWithPrompt(studyInput, "study");
  }

  function renderMarkdown(text: string) {
    return text
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n\n/g, "</p><p>")
      .replace(/\n/g, "<br/>");
  }

  const tabs: { id: Tool; label: string }[] = [
    { id: "prayer", label: "Prayer Gen" },
    { id: "guide",  label: "Reading Guide" },
    { id: "study",  label: "Study Assistant" },
  ];

  return (
    <div className="space-y-12 pb-32">
      <header className="space-y-2">
        <h2 className="serif text-5xl" style={{ color: "var(--text)" }}>
          Sanctuary AI
        </h2>
        <p className="text-sm italic" style={{ color: "var(--text-soft)" }}>
          Grounded spiritual guidance &amp; deep study tools.
        </p>
      </header>

      <div className="grid gap-8">
        {/* Tool Card */}
        <div className="card p-8 space-y-8">
          {/* Tabs */}
          <div
            className="flex items-center gap-6 pb-5"
            style={{ borderBottom: "1px solid var(--border)" }}
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTool(tab.id)}
                className="text-[10px] font-bold uppercase tracking-widest transition-colors"
                style={{ color: activeTool === tab.id ? "var(--accent)" : "var(--text-soft)" }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── Prayer Generator ── */}
          {activeTool === "prayer" && (
            <div className="space-y-6">
              {/* Prayer Type Grid */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: "var(--text-soft)" }}>
                  Prayer Type
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {PRAYER_TYPES.map((pt) => (
                    <button
                      key={pt.id}
                      onClick={() => setPrayerType(pt.id)}
                      className="p-4 rounded-2xl text-left transition-all"
                      style={{
                        border: `1px solid ${prayerType === pt.id ? "var(--accent)" : "var(--border)"}`,
                        background: prayerType === pt.id ? "var(--accent-soft)" : "var(--bg)",
                      }}
                    >
                      <p
                        className="text-xs font-bold uppercase tracking-widest"
                        style={{ color: prayerType === pt.id ? "var(--accent)" : "var(--text)" }}
                      >
                        {pt.label}
                      </p>
                      <p className="text-[10px] mt-1" style={{ color: "var(--text-soft)" }}>
                        {pt.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Intention Input */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: "var(--text-soft)" }}>
                  Intention (optional)
                </p>
                <textarea
                  value={prayerIntention}
                  onChange={(e) => setPrayerIntention(e.target.value)}
                  placeholder="What is on your heart? A person, a need, a season of life..."
                  className="w-full bg-transparent border-none focus:ring-0 serif text-xl min-h-[100px] resize-none"
                  style={{ color: "var(--text)", outline: "none" }}
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={runPrayer}
                  disabled={loading}
                  className="btn-prime flex items-center gap-2"
                >
                  {loading && <span className="loader-ring" />}
                  {loading ? "Writing..." : "Generate Prayer"}
                </button>
              </div>
            </div>
          )}

          {/* ── Reading Guide ── */}
          {activeTool === "guide" && (
            <div className="space-y-6">
              {/* Book Selector */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: "var(--text-soft)" }}>
                  Book of the Bible
                </p>
                <select
                  value={guideBook}
                  onChange={(e) => setGuideBook(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm font-medium"
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--border)",
                    color: "var(--text)",
                    outline: "none",
                  }}
                >
                  {BOOKS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Duration */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: "var(--text-soft)" }}>
                  Duration
                </p>
                <div className="flex gap-3">
                  {GUIDE_DURATIONS.map((d) => (
                    <button
                      key={d.days}
                      onClick={() => setGuideDays(d.days)}
                      className="flex-1 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all"
                      style={{
                        border: `1px solid ${guideDays === d.days ? "var(--accent)" : "var(--border)"}`,
                        background: guideDays === d.days ? "var(--accent-soft)" : "var(--bg)",
                        color: guideDays === d.days ? "var(--accent)" : "var(--text-soft)",
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Focus / Theme */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: "var(--text-soft)" }}>
                  Personal Focus (optional)
                </p>
                <textarea
                  value={guideFocus}
                  onChange={(e) => setGuideFocus(e.target.value)}
                  placeholder="e.g. faith in hard times, God's promises, understanding grace..."
                  className="w-full bg-transparent border-none focus:ring-0 serif text-xl min-h-[80px] resize-none"
                  style={{ color: "var(--text)", outline: "none" }}
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={runGuide}
                  disabled={loading}
                  className="btn-prime flex items-center gap-2"
                >
                  {loading && <span className="loader-ring" />}
                  {loading ? "Building Plan..." : "Create Reading Plan"}
                </button>
              </div>
            </div>
          )}

          {/* ── Study Assistant ── */}
          {activeTool === "study" && (
            <div className="space-y-6">
              <textarea
                value={studyInput}
                onChange={(e) => setStudyInput(e.target.value)}
                placeholder="Ask about a passage, theological concept, biblical character, or doctrinal question..."
                className="w-full bg-transparent border-none focus:ring-0 serif text-2xl min-h-[150px] resize-none"
                style={{ color: "var(--text)", outline: "none" }}
              />
              <div className="flex justify-end">
                <button
                  onClick={runStudy}
                  disabled={loading || !studyInput.trim()}
                  className="btn-prime flex items-center gap-2"
                >
                  {loading && <span className="loader-ring" />}
                  {loading ? "Seeking..." : "Illuminate"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Prayer Result ── */}
        {activeTool === "prayer" && (prayerResult || loading) && (
          <div className="card p-10 space-y-6 page-transition">
            <div className="flex items-center gap-3">
              <div className="w-1 h-8 rounded-full" style={{ background: "var(--accent)" }} />
              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                {PRAYER_TYPES.find((p) => p.id === prayerType)?.label} Prayer
              </span>
            </div>
            {loading && !prayerResult ? (
              <div className="flex items-center gap-3 py-4">
                <div className="loader-ring" />
                <span className="text-sm" style={{ color: "var(--text-soft)" }}>Writing your prayer...</span>
              </div>
            ) : (
              <div
                className="serif text-xl leading-[2] italic"
                style={{ color: "var(--text)", whiteSpace: "pre-wrap" }}
              >
                {prayerResult.replace(/\*\*(.*?)\*\*/g, "$1")}
                {loading && (
                  <span
                    className="inline-block w-0.5 h-5 ml-0.5 align-middle animate-pulse"
                    style={{ background: "var(--accent)" }}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Reading Guide Result ── */}
        {activeTool === "guide" && loading && !guideResult && (
          <div className="card p-10 flex items-center gap-3">
            <div className="loader-ring" />
            <span className="text-sm" style={{ color: "var(--text-soft)" }}>Building your reading plan...</span>
          </div>
        )}
        {activeTool === "guide" && guideResult && (
          <div className="card p-10 space-y-6 page-transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-1 h-8 rounded-full" style={{ background: "var(--accent)" }} />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                    {guideDays}-Day Reading Plan
                  </span>
                  <p className="text-xs mt-0.5 font-semibold" style={{ color: "var(--text-soft)" }}>
                    {guideBook}
                  </p>
                </div>
              </div>
            </div>
            <div
              className="space-y-5"
              style={{ color: "var(--text)" }}
            >
              {guideResult.split(/\n(?=\*\*Day)/).map((section, i) => {
                const isDay = section.startsWith("**Day");
                if (isDay) {
                  const lines = section.split("\n");
                  const titleLine = lines[0].replace(/\*\*/g, "");
                  const rest = lines.slice(1).join("\n");
                  return (
                    <div
                      key={i}
                      className="p-6 rounded-2xl space-y-3"
                      style={{ background: "var(--bg)", border: "1px solid var(--border)" }}
                    >
                      <p className="font-bold text-sm" style={{ color: "var(--accent)" }}>
                        {titleLine}
                      </p>
                      <div
                        className="serif text-base leading-relaxed"
                        style={{ color: "var(--text-soft)" }}
                        dangerouslySetInnerHTML={{ __html: rest.replace(/\*\*(.+?)\*\*/g, "<strong style='color:var(--text)'>$1</strong>").replace(/\n/g, "<br/>") }}
                      />
                    </div>
                  );
                }
                return (
                  <div
                    key={i}
                    className="serif text-base leading-relaxed"
                    style={{ color: "var(--text-soft)" }}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(section) }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* ── Study Result ── */}
        {activeTool === "study" && (studyResult || loading) && (
          <div
            className="card p-10 serif text-xl leading-relaxed page-transition"
            style={{ color: "var(--text-soft)", fontStyle: "italic", whiteSpace: "pre-wrap" }}
          >
            {loading && !studyResult ? (
              <div className="flex items-center gap-3">
                <div className="loader-ring" />
                <span className="text-sm">Seeking wisdom...</span>
              </div>
            ) : (
              <>
                {studyResult.replace(/\*\*(.*?)\*\*/g, "$1")}
                {loading && (
                  <span
                    className="inline-block w-0.5 h-5 ml-0.5 align-middle animate-pulse"
                    style={{ background: "var(--accent)" }}
                  />
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
