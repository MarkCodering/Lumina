"use client";

import Link from "next/link";

export default function MobileHeader() {
  return (
    <header
      className="fixed top-0 w-full z-40 glass lg:hidden px-6 h-16 flex items-center justify-between"
    >
      <Link href="/">
        <h1 className="serif text-2xl font-semibold" style={{ color: "var(--text)" }}>
          Lumina
        </h1>
      </Link>
      <Link href="/settings" className="p-2" style={{ color: "var(--text-soft)" }}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </Link>
    </header>
  );
}
