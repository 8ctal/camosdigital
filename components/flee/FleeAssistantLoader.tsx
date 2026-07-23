"use client";

import dynamic from "next/dynamic";

/**
 * The chat panel is a sales tool, not decoration, so it survives lite mode —
 * but it never blocks first paint: the whole component (and its icons)
 * arrives in its own client chunk after hydration.
 */
const FleeAssistant = dynamic(
  () => import("./FleeAssistant").then((m) => m.FleeAssistant),
  { ssr: false },
);

export default function FleeAssistantLoader() {
  return <FleeAssistant />;
}
