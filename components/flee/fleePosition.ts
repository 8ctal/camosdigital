/**
 * Flee's live on-screen position, published by FleeStage each frame (viewport
 * pixels) and read by the chat bubble so it can lean out of him on desktop.
 * A plain mutable singleton — no React state, no per-frame re-renders.
 * `visible` is false whenever the stage is unmounted (lite mode) or Flee is
 * shrunk away, so consumers fall back to a fixed corner.
 */
export const fleeScreen = { x: 0, y: 0, visible: false };
