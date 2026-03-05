"use client";

import { useApp } from "@/lib/store";

export default function JournalPage() {
  const { reflections, deleteReflection } = useApp();

  return (
    <div className="space-y-12 pb-32">
      <header className="flex justify-between items-end">
        <div className="space-y-2">
          <h2 className="serif text-5xl" style={{ color: "var(--text)" }}>
            Reflections
          </h2>
          <p className="text-sm" style={{ color: "var(--text-soft)" }}>
            Your walk with the Spirit.
          </p>
        </div>
      </header>

      <div className="grid gap-8">
        {reflections.length === 0 ? (
          <div
            className="py-32 text-center italic serif text-2xl"
            style={{ color: "var(--border)" }}
          >
            The pages are waiting for your thoughts.
          </div>
        ) : (
          reflections.map((r, i) => (
            <div key={i} className="card p-10 space-y-4 group">
              <div className="flex justify-between items-start">
                <span
                  className="text-[10px] font-bold uppercase tracking-widest"
                  style={{ color: "var(--accent)" }}
                >
                  {r.ref}
                </span>
                <button
                  onClick={() => deleteReflection(i)}
                  className="opacity-0 group-hover:opacity-100 transition-all"
                  style={{ color: "var(--border)" }}
                  onMouseOver={(e) => (e.currentTarget.style.color = "#f87171")}
                  onMouseOut={(e) => (e.currentTarget.style.color = "var(--border)")}
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
              <p className="serif text-2xl leading-snug" style={{ color: "var(--text)" }}>
                &ldquo;{r.text}&rdquo;
              </p>
              <div
                className="text-[9px] font-bold uppercase tracking-widest pt-4"
                style={{ color: "var(--text-soft)" }}
              >
                {new Date(r.date).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
