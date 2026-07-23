"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useLiteMode } from "@/lib/lite";

const SIMPLEX_2D = /* glsl */ `
  vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                        -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
`;

const VERTEX = /* glsl */ `
  uniform float uTime;
  varying float vGlow;
  varying float vDepth;
  varying float vEdge;

  ${SIMPLEX_2D}

  void main() {
    vec3 p = position;
    float t = uTime;

    // slow drifting field — signals, not terrain: low amplitude, long wavelength
    float n1 = snoise(vec2(p.x * 0.012, p.z * 0.045 + t * 0.22));
    float n2 = snoise(vec2(p.x * 0.05, p.z * 0.09 - t * 0.14));
    p.y += n1 * 6.5 + n2 * 1.4;

    // data packets: bright pulses traveling along each stream
    float packet = snoise(vec2(p.x * 0.02 - t * 0.6, p.z * 0.035));
    vGlow = smoothstep(0.55, 0.95, packet);

    vDepth = clamp(1.0 - (abs(p.z) / 200.0), 0.0, 1.0);
    vEdge = 1.0 - pow(min(abs(p.x) / 120.0, 1.0), 2.4);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uOpacity;
  varying float vGlow;
  varying float vDepth;
  varying float vEdge;

  void main() {
    vec3 base = vec3(0.34, 0.35, 0.42);
    vec3 accent = vec3(0.506, 0.537, 0.996); /* #8189FE */
    vec3 color = mix(base, accent, vGlow * 0.85);
    float alpha = (0.13 + vGlow * 0.32) * vDepth * vEdge * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

type SignalFieldProps = {
  className?: string;
  /** master opacity multiplier — the finale reprises the field faintly */
  opacity?: number;
};

/**
 * The hero atmosphere: a field of horizontal signal streams flowing through
 * space, displaced by slow noise, with brighter "packets" traveling along
 * them. Deliberately quiet — signals, not mountains.
 */
export function SignalField({ className = "", opacity = 1 }: SignalFieldProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lite = useLiteMode();

  useEffect(() => {
    if (lite) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      return; // no WebGL — the page stands on its own without atmosphere
    }
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 600);
    camera.position.set(0, 15, 46);
    camera.lookAt(0, 4, -90);

    // one LineSegments mesh: ROWS streams receding in z
    const ROWS = 42;
    const SEGS = 120;
    const WIDTH = 240;
    const DEPTH = 185;
    const verts: number[] = [];
    for (let r = 0; r < ROWS; r++) {
      const z = -6 - (r / (ROWS - 1)) * DEPTH;
      for (let s = 0; s < SEGS; s++) {
        const x0 = -WIDTH / 2 + (s / SEGS) * WIDTH;
        const x1 = -WIDTH / 2 + ((s + 1) / SEGS) * WIDTH;
        verts.push(x0, 0, z, x1, 0, z);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));

    const uniforms = {
      uTime: { value: 0 },
      uOpacity: { value: opacity },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lines = new THREE.LineSegments(geo, mat);
    scene.add(lines);

    // sparse drifting particles — dust in the signal
    const COUNT = 200;
    const pPos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 220;
      pPos[i * 3 + 1] = Math.random() * 60;
      pPos[i * 3 + 2] = -Math.random() * 180;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x8189fe,
      size: 1.5,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.22 * opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    const clock = new THREE.Clock();
    let rafId = 0;
    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    let running = false;
    let firstFrame = true;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const renderFrame = () => {
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        canvas.style.opacity = "1";
      }
    };

    const loop = () => {
      if (!running) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      uniforms.uTime.value += dt * 0.55;

      // gentle particle rise
      const arr = pGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < COUNT; i++) {
        arr[i * 3 + 1] += dt * 0.9;
        if (arr[i * 3 + 1] > 62) arr[i * 3 + 1] = 0;
      }
      pGeo.attributes.position.needsUpdate = true;

      // soft camera parallax
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      camera.position.x = pointer.x * 3;
      camera.position.y = 15 + pointer.y * 1.5;
      camera.lookAt(0, 4, -90);

      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    const syncRunning = () => {
      const shouldRun = inView && tabVisible && !prefersReduced;
      if (shouldRun && !running) {
        running = true;
        clock.getDelta();
        rafId = requestAnimationFrame(loop);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(rafId);
      }
    };

    const resize = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (prefersReduced) renderFrame();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onVisibility = () => {
      tabVisible = document.visibilityState === "visible";
      syncRunning();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncRunning();
      },
      { threshold: 0 },
    );
    io.observe(wrap);

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    resize();

    if (prefersReduced) {
      // one calm, frozen frame
      uniforms.uTime.value = 8;
      renderFrame();
    } else {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      syncRunning();
    }

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      geo.dispose();
      mat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, [opacity, lite]);

  if (lite) return null;

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <canvas
        ref={canvasRef}
        className="h-full w-full opacity-0 transition-opacity duration-1000 ease-out"
      />
    </div>
  );
}
