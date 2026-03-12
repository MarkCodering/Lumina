"use client";

/**
 * Isomorphic storage utility.
 * - In Tauri desktop: uses tauri-plugin-store (native file in ~/Application Support/Lumina/)
 * - In browser: falls back to localStorage
 */

import type { Store } from "@tauri-apps/plugin-store";

let _store: Store | null = null;
let _isTauri: boolean | null = null;

function isTauri(): boolean {
  if (_isTauri !== null) return _isTauri;
  _isTauri =
    typeof window !== "undefined" &&
    typeof (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ !== "undefined";
  return _isTauri;
}

async function getStore(): Promise<Store | null> {
  if (!isTauri()) return null;
  if (_store) return _store;
  try {
    const { load } = await import("@tauri-apps/plugin-store");
    _store = await load("lumina.json", { autoSave: true, defaults: {} });
    return _store;
  } catch {
    return null;
  }
}

export async function storeSet(key: string, value: string): Promise<void> {
  const store = await getStore();
  if (store) {
    await store.set(key, value);
  } else {
    localStorage.setItem(key, value);
  }
}

export async function storeGet(key: string): Promise<string | null> {
  const store = await getStore();
  if (store) {
    const val = await store.get<string>(key);
    return val ?? null;
  }
  return localStorage.getItem(key);
}

export async function storeDelete(key: string): Promise<void> {
  const store = await getStore();
  if (store) {
    await store.delete(key);
  } else {
    localStorage.removeItem(key);
  }
}

/** Synchronous read — always from localStorage (used for initial hydration SSR-safe) */
export function storeGetSync(key: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(key);
}

/** Synchronous write — writes to both localStorage (immediate) and queues async Tauri write */
export function storeSetSync(key: string, value: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, value);
  if (isTauri()) {
    storeSet(key, value).catch(() => {});
  }
}
