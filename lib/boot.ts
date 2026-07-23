"use client";

import { useSyncExternalStore } from "react";

/**
 * Boot lifecycle store — single source of truth shared by BootLoader (the
 * preloader overlay), FleeStage (which reports real GLB load progress) and
 * Hero (whose entrance waits for the loader to exit).
 *
 * progress     0..1 real asset progress, monotonic.
 * assetsReady  the model resolved (or a failsafe decided to stop waiting).
 * bootDone     the loader finished its exit — entrances may fire.
 */
export type BootState = {
  progress: number;
  assetsReady: boolean;
  bootDone: boolean;
};

let state: BootState = { progress: 0, assetsReady: false, bootDone: false };

const listeners = new Set<() => void>();

function emit(next: Partial<BootState>) {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn());
}

export function reportAssetProgress(p: number) {
  const clamped = Math.min(1, Math.max(state.progress, p));
  if (clamped !== state.progress) emit({ progress: clamped });
}

export function markAssetsReady() {
  if (!state.assetsReady) emit({ progress: 1, assetsReady: true });
}

export function completeBoot() {
  if (!state.bootDone) emit({ bootDone: true });
}

export function getBootState(): BootState {
  return state;
}

export function subscribeBoot(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const SERVER_SNAPSHOT: BootState = {
  progress: 0,
  assetsReady: false,
  bootDone: false,
};

export function useBootState(): BootState {
  return useSyncExternalStore(
    subscribeBoot,
    getBootState,
    () => SERVER_SNAPSHOT,
  );
}
