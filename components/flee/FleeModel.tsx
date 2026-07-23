"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { gsap } from "@/lib/gsap";
import { markAssetsReady } from "@/lib/boot";

const BODY_PATH = "/models/flee-body.glb";
const GLASSES_PATH = "/models/flee-glasses.glb";
const DRACO_DECODER_PATH = "/draco/";

/** Fired (window) to make Flee's glasses slip off and snap back. */
export const GLASSES_EVENT = "flee:glasses";

/* The glasses GLB was normalized standalone (Meshy canonical size), so it
   arrives body-sized — these constants seat it on the face. Calibrated
   visually against the hero pose; body space: feet y=0, head y≈1.9.
   z pulled from 0.09 → 0.0 so the lenses sit against the face instead of
   floating in front of it. */
const GLASSES_POSITION: [number, number, number] = [-0.02, 1.0, 0.0];
const GLASSES_SCALE = 0.38;
/** floor rest heights (body space) for the drop gag */
const GLASSES_FLOOR_Y = 0.05;
const GLASSES_BOUNCE_Y = 0.14;

/**
 * Both compressed GLBs are a single static mesh + material — all of
 * Flee's life is procedural (see FleeStage). Typed locally instead of
 * importing GLTF from three-stdlib (transitive dep — pnpm strict).
 */
type GLTFResult = {
  nodes: { model: THREE.Mesh };
  materials: { model: THREE.MeshStandardMaterial };
};

type FleeModelProps = ThreeElements["group"] & {
  /** main rig only: reacts to the glasses-drop event (clones stay still) */
  interactive?: boolean;
};

export function FleeModel({ interactive = false, ...props }: FleeModelProps) {
  const body = useGLTF(BODY_PATH, DRACO_DECODER_PATH) as unknown as GLTFResult;
  const glasses = useGLTF(
    GLASSES_PATH,
    DRACO_DECODER_PATH,
  ) as unknown as GLTFResult;
  const glassesRef = useRef<THREE.Group>(null);

  // rendering under <Suspense> means the models resolved — unblock the boot
  useEffect(() => {
    markAssetsReady();
  }, []);

  // the chamber trick: glasses slip off, hit the floor, spring back on
  useEffect(() => {
    if (!interactive) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tl: gsap.core.Timeline | null = null;
    const onDrop = () => {
      const g = glassesRef.current;
      if (!g || (tl && tl.isActive())) return;
      tl = gsap.timeline();
      tl.to(g.position, { y: GLASSES_FLOOR_Y, duration: 0.55, ease: "power2.in" })
        .to(g.rotation, { x: -1.1, z: 0.4, duration: 0.55, ease: "power1.in" }, "<")
        .to(g.position, { y: GLASSES_BOUNCE_Y, duration: 0.4, ease: "bounce.out" })
        .to({}, { duration: 1.0 })
        .to(g.rotation, { x: 0, z: 0, duration: 0.5, ease: "power2.out" })
        .to(
          g.position,
          { y: GLASSES_POSITION[1], duration: 0.6, ease: "back.out(1.7)" },
          "<0.05",
        );
    };

    window.addEventListener(GLASSES_EVENT, onDrop);
    return () => {
      window.removeEventListener(GLASSES_EVENT, onDrop);
      tl?.kill();
    };
  }, [interactive]);

  return (
    <group {...props} dispose={null}>
      <mesh
        name="body"
        geometry={body.nodes.model.geometry}
        material={body.materials.model}
      />
      <group
        ref={glassesRef}
        position={GLASSES_POSITION}
        scale={GLASSES_SCALE}
      >
        <mesh
          name="glasses"
          geometry={glasses.nodes.model.geometry}
          material={glasses.materials.model}
        />
      </group>
    </group>
  );
}

useGLTF.preload(BODY_PATH, DRACO_DECODER_PATH);
useGLTF.preload(GLASSES_PATH, DRACO_DECODER_PATH);
