"use client";

import { useSyncExternalStore } from "react";

/**
 * Lite mode — a user-facing kill switch for the heavy visuals (Flee's
 * WebGL stage, signal-field shaders, the 3D logo, pointer glows, the
 * gallery autorotate). Persisted per browser; reduced-motion users get
 * an equivalent treatment automatically regardless of this flag.
 */

const STORAGE_KEY = "camos:lite";

let isLiteMode = false;
let isInitialized = false;
const listeners = new Set<() => void>();

function init(): void {
  if (isInitialized) return;
  isInitialized = true;
  try {
    isLiteMode = localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    // storage unavailable — session-only toggle still works
  }
}

export function isLite(): boolean {
  if (typeof window === "undefined") return false;
  init();
  return isLiteMode;
}

export function toggleLite(): void {
  init();
  isLiteMode = !isLiteMode;
  try {
    localStorage.setItem(STORAGE_KEY, isLiteMode ? "1" : "0");
  } catch {
    // ignore — see init
  }
  listeners.forEach((listener) => listener());
}

export function subscribeLite(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** SSR snapshot is always false; the real value settles right after mount. */
export function useLiteMode(): boolean {
  return useSyncExternalStore(subscribeLite, isLite, () => false);
}
