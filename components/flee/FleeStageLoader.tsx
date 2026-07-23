"use client";

import dynamic from "next/dynamic";
import { useLiteMode } from "@/lib/lite";

/**
 * Client-only entry for the 3D Flee stage. No loading fallback: the stage is
 * a fixed, pointer-transparent overlay, so mounting late causes zero CLS.
 * Lite mode skips the WebGL stage entirely (BootLoader unblocks itself).
 */
const FleeStage = dynamic(
  () => import("./FleeStage").then((m) => m.FleeStage),
  { ssr: false },
);

export default function FleeStageLoader() {
  const lite = useLiteMode();
  if (lite) return null;
  return <FleeStage />;
}
