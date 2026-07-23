"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";

/**
 * Flee stage contracts.
 *
 * Poses use viewport-fraction coordinates so they hold at every aspect ratio:
 *   xf / yf ∈ -1..1 → world = fraction * half viewport world size
 *   (xf +1 = right edge, yf +1 = top edge). scale is absolute (model is
 *   1.9 world units tall). rotX/rotY are base radians (pointer look-at is
 *   layered on top by the rig).
 */
export type FleePose = {
  xf: number;
  yf: number;
  scale: number;
  rotX?: number;
  rotY?: number;
};

/** Extra small Flees (Automation chapter): positioned like poses. */
export type FleeClone = { xf: number; yf: number; scale: number };

export type FleeWaypoint = {
  id: string;
  el: HTMLElement;
  /** pose when the section enters (scrubbed toward `exit` across the section) */
  enter: FleePose;
  /** defaults to `enter` — set for a traveling move (e.g. riding a line) */
  exit?: FleePose;
  /** clones fade in while this waypoint is active */
  clones?: FleeClone[];
};

type FleeContextValue = {
  chamberEl: HTMLElement | null;
  setChamberEl: (el: HTMLElement | null) => void;
  /** live registry, mutated in place; `waypointsVersion` bumps on change */
  waypoints: RefObject<Map<string, FleeWaypoint>>;
  waypointsVersion: number;
  registerWaypoint: (wp: FleeWaypoint) => void;
  unregisterWaypoint: (id: string) => void;
};

const FleeContext = createContext<FleeContextValue | null>(null);

export function useFlee(): FleeContextValue {
  const ctx = useContext(FleeContext);
  if (!ctx) throw new Error("useFlee must be used inside <FleeProvider>");
  return ctx;
}

/**
 * Declarative registration for story sections: give it the section ref and
 * Flee joins the scene while it's on screen.
 */
export function useFleeWaypoint(
  ref: RefObject<HTMLElement | null>,
  spec: Omit<FleeWaypoint, "el">,
) {
  const { registerWaypoint, unregisterWaypoint } = useFlee();
  // spec objects are static literals at call sites; register once per mount
  const specRef = useRef(spec);
  specRef.current = spec;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerWaypoint({ ...specRef.current, el });
    return () => unregisterWaypoint(specRef.current.id);
  }, [ref, registerWaypoint, unregisterWaypoint]);
}

export function FleeProvider({ children }: { children: ReactNode }) {
  const [chamberEl, setChamberEl] = useState<HTMLElement | null>(null);
  const waypoints = useRef<Map<string, FleeWaypoint>>(new Map());
  const [waypointsVersion, setWaypointsVersion] = useState(0);

  const registerWaypoint = useCallback((wp: FleeWaypoint) => {
    waypoints.current.set(wp.id, wp);
    setWaypointsVersion((v) => v + 1);
  }, []);

  const unregisterWaypoint = useCallback((id: string) => {
    if (waypoints.current.delete(id)) setWaypointsVersion((v) => v + 1);
  }, []);

  return (
    <FleeContext.Provider
      value={{
        chamberEl,
        setChamberEl,
        waypoints,
        waypointsVersion,
        registerWaypoint,
        unregisterWaypoint,
      }}
    >
      {children}
    </FleeContext.Provider>
  );
}
