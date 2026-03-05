"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { BOOKS, API_BIBLE } from "@/lib/store";

interface BibleApiResponse {
  text: string;
  reference: string;
}

export default function HomePage() {
  const { book, chapter, reflections } = useApp();
  const [votd, setVotd] = useState<{ text: string; reference: string } | null>(null);
  const [votdLoading, setVotdLoading] = useState(true);

  useEffect(() => {
    async function loadVOTD() {
      const today = new Date().toDateString();
      const hash = today.split("").reduce((a, b) => a + b.charCodeAt(0), 0);
      const votdBook = BOOKS[hash % BOOKS.length];
      try {
        const res = await fetch(`${API_BIBLE}${encodeURIComponent(votdBook)} 1:1`);
        const data: BibleApiResponse = await res.json();
        setVotd({ text: data.text.trim(), reference: data.reference });
      } catch {
        setVotd({ text: "The Lord is my shepherd; I shall not want.", reference: "Psalm 23:1" });
      } finally {
        setVotdLoading(false);
      }
    }
    loadVOTD();
  }, []);

  return (
    <div className="space-y-16">
      <header className="space-y-4">
        <span
          className="text-[10px] uppercase tracking-[0.4em] font-bold"
          style={{ color: "var(--accent)" }}
        >
          The Morning Watch
        </span>
        <h2 className="serif text-6xl leading-tight" style={{ color: "var(--text)" }}>
          Peace be with you.
        </h2>

        <div className="min-h-[140px] flex items-center">
          {votdLoading ? (
            <span className="italic" style={{ color: "var(--text-soft)" }}>
              Gleaning wisdom...
            </span>
          ) : votd ? (
            <div className="space-y-4" style={{ color: "var(--text)" }}>
              <p className="serif text-3xl leading-snug">&ldquo;{votd.text}&rdquo;</p>
              <cite
                className="block text-[10px] font-bold uppercase tracking-[0.2em]"
                style={{ color: "var(--accent)" }}
              >
                — {votd.reference}
              </cite>
            </div>
          ) : null}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Link href="/bible">
          <div className="card p-10 cursor-pointer space-y-6">
            <h3 className="serif text-3xl" style={{ color: "var(--text)" }}>
              Continue Reading
            </h3>
            <div className="space-y-2">
              <p
                className="text-sm font-semibold uppercase tracking-wider"
                style={{ color: "var(--accent)" }}
              >
                {book} {chapter}
              </p>
              <div
                className="w-full h-1 rounded-full overflow-hidden"
                style={{ background: "var(--border)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{ width: "35%", background: "var(--accent)" }}
                />
              </div>
            </div>
          </div>
        </Link>

        <Link href="/journal">
          <div className="card p-10 cursor-pointer space-y-6">
            <h3 className="serif text-3xl" style={{ color: "var(--text)" }}>
              Spiritual Journal
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-soft)" }}>
              You have captured {reflections.length} sacred moment
              {reflections.length !== 1 ? "s" : ""} in your journey so far.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
