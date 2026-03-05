"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Presence", id: "home" },
  { href: "/bible", label: "Scripture", id: "bible" },
  { href: "/ai", label: "AI Insights", id: "ai" },
  { href: "/journal", label: "Reflections", id: "journal" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 p-8 hidden lg:flex flex-col justify-between z-50"
      style={{ borderRight: "1px solid var(--border)" }}>
      <div className="space-y-12">
        <Link href="/">
          <h1 className="serif text-4xl font-semibold tracking-tight cursor-pointer" style={{ color: "var(--text)" }}>
            Lumina
          </h1>
        </Link>
        <nav className="flex flex-col gap-6">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={`nav-item text-left ${
                pathname === item.href ? "active" : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <Link
        href="/settings"
        className="flex items-center gap-3 transition-colors"
        style={{ color: "var(--text-soft)" }}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
          />
        </svg>
        <span className="text-[10px] font-bold uppercase tracking-widest">Configuration</span>
      </Link>
    </aside>
  );
}
