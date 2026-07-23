"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { damp, damp3 } from "maath/easing";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import {
  getBootState,
  markAssetsReady,
  reportAssetProgress,
  subscribeBoot,
} from "@/lib/boot";
import { useFlee, type FleePose, type FleeWaypoint } from "./FleeProvider";
import { FleeModel } from "./FleeModel";
import { fleeScreen } from "./fleePosition";

/** reused each frame to project Flee to screen without allocating */
const _projVec = new THREE.Vector3();

/**
 * FleeStage — the persistent 3D layer where Flee (the living cursor-arrow)
 * exists. One fixed, pointer-transparent canvas spans the viewport; GSAP
 * ScrollTriggers write into a mutable pose target and a per-frame rig chases
 * it with critically-damped easing, layering idle life (bob, breathing,
 * pointer look-at) on top. Story sections register waypoints (viewport-
 * fraction poses) via FleeProvider; the stage scrubs him between them and
 * parks him in the corner in the gaps. Up to two clone Flees join for
 * waypoints that declare them. No React state is touched per frame.
 */

type PoseTarget = {
  x: number;
  y: number;
  scale: number;
  rotX: number;
  rotY: number;
};
type PointerTarget = { x: number; y: number };
type CloneTarget = { x: number; y: number; scale: number };

const CAMERA_Z = 6;
const FOV = 35;
/** Visible world height at z=0: 2 * dist * tan(fov/2) ≈ 3.78 units. */
const WORLD_H = 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360);
/** bbox height 1.9, pivot at feet — inner offset makes the rig origin his center. */
const FEET_OFFSET_Y = -0.95;

/** Where he waits, invisible above the frame, until the boot loader exits. */
const PARKED_POSE: PoseTarget = {
  x: 0,
  y: 3.2,
  scale: 0.55,
  rotX: 0,
  rotY: -0.6,
};

/** maath smoothTime — roughly equivalent to exponential lambda 3.5–4.5. */
const SMOOTH_POSITION = 0.28;
const SMOOTH_ROTATION = 0.22;

const BOB_FREQUENCY = 1.4;
const BOB_AMPLITUDE = 0.06;
const BREATH_FREQUENCY = 0.9;
const BREATH_AMPLITUDE = 0.015;
const LOOK_YAW = 0.35;
const LOOK_PITCH = 0.12;
const MIN_SCALE = 0.0001;

/** Automation chapter supports at most two clone Flees. */
const MAX_CLONES = 2;

/* Mobile dock — must mirror FleeDock's button box (bottom-4 right-3 h-20
   w-20): Flee parks on top of the tap target that scrolls back to the hero. */
const DOCK_RIGHT_PX = 12;
const DOCK_BOTTOM_PX = 16;
const DOCK_SIZE_PX = 80;
const DOCK_SCALE = 0.2;
const CLONE_ROT_Y: readonly number[] = [0.18, -0.18];
const CLONE_BOB_PHASE = 1.9;

type FleeRigProps = {
  target: RefObject<PoseTarget>;
  pointer: RefObject<PointerTarget>;
  /** false under prefers-reduced-motion: snap to target, no idle life */
  life: RefObject<boolean>;
};

function FleeRig({ target, pointer, life }: FleeRigProps) {
  const groupRef = useRef<THREE.Group>(null);
  const position = useRef(
    new THREE.Vector3(PARKED_POSE.x, PARKED_POSE.y, 0),
  );
  const scale = useRef({ value: PARKED_POSE.scale });
  const rotation = useRef({ x: PARKED_POSE.rotX, y: PARKED_POSE.rotY });

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const pose = target.current;
    const dt = Math.min(delta, 0.1);
    const isAlive = life.current;

    const yawTarget =
      pose.rotY + (isAlive ? pointer.current.x * LOOK_YAW : 0);
    const pitchTarget =
      pose.rotX + (isAlive ? -pointer.current.y * LOOK_PITCH : 0);

    if (isAlive) {
      damp3(position.current, [pose.x, pose.y, 0], SMOOTH_POSITION, dt);
      damp(scale.current, "value", pose.scale, SMOOTH_POSITION, dt);
      damp(rotation.current, "y", yawTarget, SMOOTH_ROTATION, dt);
      damp(rotation.current, "x", pitchTarget, SMOOTH_ROTATION, dt);
    } else {
      position.current.set(pose.x, pose.y, 0);
      scale.current.value = pose.scale;
      rotation.current.x = pose.rotX;
      rotation.current.y = pose.rotY;
    }

    const time = state.clock.elapsedTime;
    const bob = isAlive
      ? Math.sin(time * BOB_FREQUENCY) * BOB_AMPLITUDE * scale.current.value
      : 0;
    const breath = isAlive
      ? 1 + Math.sin(time * BREATH_FREQUENCY) * BREATH_AMPLITUDE
      : 1;

    group.position.set(position.current.x, position.current.y + bob, 0);
    group.scale.setScalar(Math.max(scale.current.value * breath, MIN_SCALE));
    group.rotation.set(rotation.current.x, rotation.current.y, 0);

    // publish his on-screen center so the chat bubble can lean out of him
    _projVec.set(position.current.x, position.current.y + bob, 0).project(state.camera);
    fleeScreen.x = (_projVec.x * 0.5 + 0.5) * state.size.width;
    fleeScreen.y = (-_projVec.y * 0.5 + 0.5) * state.size.height;
    fleeScreen.visible = scale.current.value > 0.04 && getBootState().bootDone;
  });

  return (
    <group ref={groupRef}>
      {/* pivot correction: outer group origin = model center, not feet */}
      <group position={[0, FEET_OFFSET_Y, 0]}>
        <Suspense fallback={null}>
          <FleeModel interactive />
        </Suspense>
      </group>
    </group>
  );
}

type CloneRigProps = {
  targets: RefObject<CloneTarget[]>;
  index: number;
  /** false under prefers-reduced-motion: clones never appear (scale stays 0) */
  life: RefObject<boolean>;
};

/**
 * A lighter rig for the clone Flees: damped position/scale toward the shared
 * targets array, fixed yaw, bob with a per-clone phase offset. No pointer
 * look-at, no breathing — they are background presence, not the protagonist.
 * drei caches the GLTF, so each clone shares geometry with the main rig.
 */
function CloneRig({ targets, index, life }: CloneRigProps) {
  const groupRef = useRef<THREE.Group>(null);
  const position = useRef(new THREE.Vector3(0, 0, 0));
  const scale = useRef({ value: 0 });

  useFrame((state, delta) => {
    const group = groupRef.current;
    const cloneTarget = targets.current[index];
    if (!group || !cloneTarget) return;

    const dt = Math.min(delta, 0.1);
    const isAlive = life.current;

    if (isAlive) {
      damp3(
        position.current,
        [cloneTarget.x, cloneTarget.y, 0],
        SMOOTH_POSITION,
        dt,
      );
      damp(scale.current, "value", cloneTarget.scale, SMOOTH_POSITION, dt);
    } else {
      position.current.set(cloneTarget.x, cloneTarget.y, 0);
      scale.current.value = cloneTarget.scale;
    }

    const time = state.clock.elapsedTime;
    const bob = isAlive
      ? Math.sin(time * BOB_FREQUENCY + index * CLONE_BOB_PHASE) *
        BOB_AMPLITUDE *
        scale.current.value
      : 0;

    group.position.set(position.current.x, position.current.y + bob, 0);
    group.scale.setScalar(Math.max(scale.current.value, MIN_SCALE));
    group.rotation.set(0, CLONE_ROT_Y[index] ?? 0, 0);
  });

  return (
    <group ref={groupRef}>
      <group position={[0, FEET_OFFSET_Y, 0]}>
        <Suspense fallback={null}>
          <FleeModel />
        </Suspense>
      </group>
    </group>
  );
}

/** Streams real GLB load progress into the boot store (lives outside Canvas). */
function BootProgressReporter() {
  const { progress } = useProgress();

  useEffect(() => {
    reportAssetProgress(progress / 100);
  }, [progress]);

  return null;
}

function detectWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(
      probe.getContext("webgl2") ?? probe.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

export function FleeStage() {
  const { chamberEl, waypoints, waypointsVersion } = useFlee();
  // WebGL guard — this file is only ever loaded client-side (ssr:false), so
  // probing during the lazy state init is safe
  const [webglSupported] = useState(detectWebGL);

  const target = useRef<PoseTarget>({ ...PARKED_POSE });
  const pointer = useRef<PointerTarget>({ x: 0, y: 0 });
  const life = useRef(false);
  const clonesTarget = useRef<CloneTarget[]>(
    Array.from({ length: MAX_CLONES }, () => ({ x: 0, y: 0, scale: 0 })),
  );

  // no WebGL: render nothing, but never hold the boot loader hostage
  useEffect(() => {
    if (!webglSupported) markAssetsReady();
  }, [webglSupported]);

  // pointer source for the look-at: the Canvas is pointer-events-none, so
  // r3f's own state.pointer never updates — feed a normalized ref instead
  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  // choreography: boot entrance + scroll-driven poses, all writes go to the
  // refs. Re-runs when waypoints register/unregister (sections mount after
  // the stage — the first pass sees an empty registry).
  useEffect(() => {
    if (!webglSupported) return;

    const worldSize = () => ({
      h: WORLD_H,
      w: WORLD_H * (window.innerWidth / Math.max(window.innerHeight, 1)),
    });

    const chamberWorld = (chamberScale: number): PoseTarget | null => {
      if (!chamberEl) return null;
      const rect = chamberEl.getBoundingClientRect();
      const { w, h } = worldSize();
      const ndcX = ((rect.left + rect.width / 2) / window.innerWidth) * 2 - 1;
      const ndcY = -(((rect.top + rect.height / 2) / window.innerHeight) * 2 - 1);
      // never outgrow the chamber panel: cap by its rect (model is 1.9h × 1.2w)
      const rectWorldH = (rect.height / window.innerHeight) * h;
      const rectWorldW = (rect.width / window.innerWidth) * w;
      const scale = Math.min(
        chamberScale,
        (rectWorldH * 0.66) / 1.9,
        (rectWorldW * 0.6) / 1.2,
      );
      return { x: ndcX * (w / 2), y: ndcY * (h / 2), scale, rotX: 0, rotY: 0 };
    };

    const writePose = (pose: PoseTarget) => {
      const t = target.current;
      t.x = pose.x;
      t.y = pose.y;
      t.scale = pose.scale;
      t.rotX = pose.rotX;
      t.rotY = pose.rotY;
    };

    const lerpPose = (from: PoseTarget, to: PoseTarget, p: number) => {
      const t = target.current;
      t.x = from.x + (to.x - from.x) * p;
      t.y = from.y + (to.y - from.y) * p;
      t.scale = from.scale + (to.scale - from.scale) * p;
      t.rotX = from.rotX + (to.rotX - from.rotX) * p;
      t.rotY = from.rotY + (to.rotY - from.rotY) * p;
    };

    const hideClones = () => {
      for (const clone of clonesTarget.current) clone.scale = 0;
    };

    const easeInOut = gsap.parseEase("power2.inOut");
    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        reduced: "(prefers-reduced-motion: reduce)",
        small: "(max-width: 639px)",
        medium: "(min-width: 640px) and (max-width: 1239px)",
      },
      (context) => {
        const conditions = (context.conditions ?? {}) as {
          motionOk?: boolean;
          small?: boolean;
          medium?: boolean;
        };
        const small = Boolean(conditions.small);
        const medium = Boolean(conditions.medium);

        // waypoint fractions → world units, with a responsive multiplier so
        // section scenography holds on narrow screens (xf compressed toward
        // center on phones — he is scene content there, never clipped)
        const waypointScaleMul = small ? 0.62 : medium ? 0.85 : 1;
        const waypointXfMul = small ? 0.8 : 1;

        const resolvePose = (pose: FleePose): PoseTarget => {
          const { w, h } = worldSize();
          return {
            x: pose.xf * waypointXfMul * (w / 2),
            y: pose.yf * (h / 2),
            scale: pose.scale * waypointScaleMul,
            rotX: pose.rotX ?? 0,
            rotY: pose.rotY ?? 0,
          };
        };

        // x as a fraction of the half-viewport keeps him clear of the
        // headline (~73vw wide) at every aspect ratio
        const heroPose = (): PoseTarget => {
          const { w } = worldSize();
          if (small) return { x: 0, y: 1.3, scale: 0.42, rotX: 0, rotY: 0 };
          if (medium)
            return {
              x: (w / 2) * 0.58,
              y: 1.05,
              scale: 0.58,
              rotX: 0,
              rotY: 0,
            };
          return { x: (w / 2) * 0.7, y: 0.35, scale: 1, rotX: 0, rotY: 0 };
        };

        // phones: Flee docks bottom-right on top of the FleeDock tap
        // target (back-to-hero); pose derived from the button's pixel box
        // so they stay glued at every viewport size
        const dockPose = (): PoseTarget => {
          const { w, h } = worldSize();
          const cx = window.innerWidth - DOCK_RIGHT_PX - DOCK_SIZE_PX / 2;
          const cy = window.innerHeight - DOCK_BOTTOM_PX - DOCK_SIZE_PX / 2;
          return {
            x: (cx / window.innerWidth) * w - w / 2,
            y: h / 2 - (cy / window.innerHeight) * h,
            scale: DOCK_SCALE,
            rotX: 0,
            rotY: -0.15,
          };
        };

        const cornerPose = (): PoseTarget => {
          const { w, h } = worldSize();
          if (small) return dockPose();
          return {
            x: w / 2 - 0.55,
            y: h / 2 - 0.85,
            scale: 0.22,
            rotX: 0,
            rotY: 0,
          };
        };

        const chamberPose = (): PoseTarget | null =>
          chamberWorld(small ? 0.7 : 1.05);

        if (!conditions.motionOk) {
          // reduced motion: no entrance, no idle life, no clones — settle
          // into the hero pose as soon as the model exists. The canvas is
          // fixed, so once the hero scrolls away he must vanish or he'd sit
          // frozen on top of every later section; an IntersectionObserver
          // (no animation, instant set) gates his visibility to the hero.
          life.current = false;
          hideClones();
          let heroVisible = true;
          let unsubscribe: (() => void) | null = null;
          const settle = () => {
            const pose = heroPose();
            writePose(heroVisible ? pose : { ...pose, scale: 0 });
          };
          const heroEl = document.querySelector("#top");
          let observer: IntersectionObserver | null = null;
          if (heroEl) {
            observer = new IntersectionObserver(
              ([entry]) => {
                heroVisible = entry.isIntersecting;
                settle();
              },
              { threshold: 0 },
            );
            observer.observe(heroEl);
          }
          if (getBootState().assetsReady) {
            settle();
          } else {
            unsubscribe = subscribeBoot(() => {
              if (getBootState().assetsReady) {
                settle();
                unsubscribe?.();
                unsubscribe = null;
              }
            });
          }
          return () => {
            observer?.disconnect();
            unsubscribe?.();
          };
        }

        life.current = true;

        // until the loader exits he waits above the frame
        if (!getBootState().bootDone) {
          writePose({ ...PARKED_POSE, x: heroPose().x });
        }

        let entranceTl: gsap.core.Timeline | null = null;

        // scroll state is fully derived: every trigger funnels through one
        // writer so refreshes/resizes can never leave a stale pose behind
        const triggers: {
          hero?: ScrollTrigger;
          dock?: ScrollTrigger;
          hold?: ScrollTrigger;
          release?: ScrollTrigger;
        } = {};

        // waypoint triggers in document order (filled in below, read here)
        const waypointEntries: { wp: FleeWaypoint; st: ScrollTrigger }[] = [];

        const syncClones = (wp: FleeWaypoint | null) => {
          const clones = wp?.clones ?? [];
          for (let i = 0; i < MAX_CLONES; i++) {
            const cloneTarget = clonesTarget.current[i];
            const clone = clones[i];
            if (clone) {
              const resolved = resolvePose({ ...clone });
              cloneTarget.x = resolved.x;
              cloneTarget.y = resolved.y;
              cloneTarget.scale = resolved.scale;
            } else {
              // shrink away in place — position untouched so the exit
              // reads as a collapse, not a fly-off
              cloneTarget.scale = 0;
            }
          }
        };

        const syncToScroll = () => {
          const { hero, dock, hold, release } = triggers;

          // (1) chamber choreography keeps top priority
          if (release && release.progress > 0) {
            const chamber = chamberPose();
            if (chamber) {
              syncClones(null);
              lerpPose(chamber, cornerPose(), easeInOut(release.progress));
              return;
            }
          }
          if (hold?.isActive) {
            const chamber = chamberPose();
            if (chamber) {
              syncClones(null);
              writePose(chamber);
              return;
            }
          }
          if (dock && dock.progress > 0) {
            const chamber = chamberPose();
            if (chamber) {
              syncClones(null);
              lerpPose(cornerPose(), chamber, easeInOut(dock.progress));
              return;
            }
          }

          // (2) waypoints: the LAST one in document order still in flight
          // wins (progress strictly inside 0..1); fully passed or not yet
          // reached sections fall through to hero/corner. On phones the
          // waypoints are skipped entirely — Flee lives in the dock there
          // instead of weaving over section content.
          if (!small) {
            let active: { wp: FleeWaypoint; st: ScrollTrigger } | null = null;
            for (const entry of waypointEntries) {
              const p = entry.st.progress;
              if (p > 0 && p < 1) active = entry;
            }
            if (active) {
              const p = easeInOut(active.st.progress);
              const enter = resolvePose(active.wp.enter);
              const exit = resolvePose(active.wp.exit ?? active.wp.enter);
              syncClones(active.wp);
              lerpPose(enter, exit, p);
              return;
            }
          }
          syncClones(null);

          // (3) hero exit → (4) corner park
          if (!hero) return;
          // pre-boot at the top of the page: stay parked above the frame
          if (hero.progress <= 0 && !getBootState().bootDone) return;
          if (entranceTl?.isActive()) {
            if (hero.progress > 0.02) {
              // scrolled away mid-entrance — hand control to the scroll writer
              entranceTl.progress(1);
            } else {
              return; // the entrance owns the target for now
            }
          }
          lerpPose(heroPose(), cornerPose(), easeInOut(hero.progress));
        };

        // (c) hero exit → corner park
        triggers.hero = ScrollTrigger.create({
          trigger: "#top",
          start: "top top",
          end: "bottom 25%",
          onUpdate: syncToScroll,
        });

        // (d) chamber dock: glide in, hold (tracking the chamber's rect,
        // re-read per scrolled frame — Lenis-synced), then release
        if (chamberEl) {
          triggers.dock = ScrollTrigger.create({
            trigger: chamberEl,
            start: "top 75%",
            end: "center center",
            onUpdate: syncToScroll,
          });
          triggers.hold = ScrollTrigger.create({
            trigger: chamberEl,
            start: "center center",
            end: "bottom 45%",
            onUpdate: syncToScroll,
          });
          triggers.release = ScrollTrigger.create({
            trigger: chamberEl,
            start: "bottom 45%",
            end: "bottom 20%",
            onUpdate: syncToScroll,
          });
        }

        // (e) section waypoints, sorted by document position so the "last
        // active wins" rule matches reading order (created inside the
        // matchMedia scope — mm.revert() cleans them up)
        const registered = Array.from(waypoints.current?.values() ?? []).sort(
          (a, b) => a.el.offsetTop - b.el.offsetTop,
        );
        for (const wp of registered) {
          waypointEntries.push({
            wp,
            st: ScrollTrigger.create({
              trigger: wp.el,
              start: "top 60%",
              end: "bottom 55%",
              onUpdate: syncToScroll,
            }),
          });
        }

        // layout changed (resize, fonts, refresh) — re-derive the pose
        ScrollTrigger.addEventListener("refresh", syncToScroll);

        // (b) boot entrance: the cursor descends and comes alive
        let unsubscribeBootFn: (() => void) | null = null;
        const enter = () => {
          if ((triggers.hero?.progress ?? 0) > 0.02) {
            // the page was scrolled during boot — skip the descent
            syncToScroll();
            return;
          }
          const hero = heroPose();
          entranceTl = gsap.timeline();
          entranceTl.to(target.current, {
            x: hero.x,
            y: hero.y,
            scale: hero.scale,
            rotX: hero.rotX,
            rotY: hero.rotY,
            duration: 1.4,
            ease: "expo.out",
            overwrite: "auto",
          });
        };
        if (getBootState().bootDone) {
          enter();
        } else {
          unsubscribeBootFn = subscribeBoot(() => {
            if (getBootState().bootDone) {
              unsubscribeBootFn?.();
              unsubscribeBootFn = null;
              enter();
            }
          });
        }

        return () => {
          ScrollTrigger.removeEventListener("refresh", syncToScroll);
          unsubscribeBootFn?.();
          entranceTl?.kill();
          entranceTl = null;
          // ScrollTriggers created in this scope are reverted by matchMedia
        };
      },
    );

    return () => mm.revert();
  }, [webglSupported, chamberEl, waypoints, waypointsVersion]);

  if (!webglSupported) return null;

  return (
    <div
      data-flee-stage=""
      className="pointer-events-none fixed inset-0 z-40"
      aria-hidden="true"
    >
      <BootProgressReporter />
      <Canvas
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        dpr={[1, 1.5]}
        camera={{ fov: FOV, position: [0, 0, CAMERA_Z] }}
        frameloop="always"
        // r3f re-enables pointer events on its wrapper; the stage overlays
        // the whole page and must never intercept clicks (see globals.css)
        style={{ pointerEvents: "none" }}
      >
        <hemisphereLight
          color="#8189fe"
          groundColor="#1a1a22"
          intensity={1.2}
        />
        <directionalLight color="#ffffff" intensity={2.2} position={[2, 3, 4]} />
        <directionalLight color="#523eed" intensity={3.0} position={[-3, 2, -3]} />
        <directionalLight
          color="#ffffff"
          intensity={0.6}
          position={[-2, 0.5, 3]}
        />
        <FleeRig target={target} pointer={pointer} life={life} />
        <CloneRig targets={clonesTarget} index={0} life={life} />
        <CloneRig targets={clonesTarget} index={1} life={life} />
      </Canvas>
    </div>
  );
}
