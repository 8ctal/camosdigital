"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useLiteMode } from "@/lib/lite";

/*
 * Colour field for the thesis section, adapted from
 * design-ideas/SHADER_animation.jsx: interfering RGB line-waves rendered on
 * transparency (alpha = brightness) so only the coloured streaks show and the
 * black stays out of the way of the dark section behind. It brings real
 * colour to a page that reads flat. Pauses off-screen and in background tabs;
 * reduced motion gets one frozen frame; lite mode gets nothing.
 */

const VERTEX = /* glsl */ `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uIntensity;

  void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution.xy) / min(uResolution.x, uResolution.y);
    float t = uTime * 0.045;
    float lineWidth = 0.0045;

    // a wider per-channel phase offset splits R/G/B into distinct coloured
    // bands (chromatic fringing) instead of overlapping into grey
    vec3 color = vec3(0.0);
    for (int j = 0; j < 3; j++) {
      for (int i = 0; i < 5; i++) {
        color[j] += lineWidth * float(i * i) /
          abs(fract(t - 0.07 * float(j) + float(i) * 0.01) * 5.0
              - length(uv) + mod(uv.x + uv.y, 0.22));
      }
    }

    color *= uIntensity;
    // alpha follows the brightest channel, so black is transparent
    float alpha = clamp(max(color.r, max(color.g, color.b)), 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

type ShaderFieldProps = {
  className?: string;
  /** master colour strength — the veil above it keeps text legible */
  intensity?: number;
};

export function ShaderField({ className = "", intensity = 0.9 }: ShaderFieldProps) {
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
      return; // no WebGL — the section stands on its own colour-less
    }
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    camera.position.z = 1;

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uIntensity: { value: intensity },
    };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    const clock = new THREE.Clock();
    let rafId = 0;
    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    let running = false;
    let firstFrame = true;

    const renderFrame = () => {
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        canvas.style.opacity = "1";
      }
    };

    const loop = () => {
      if (!running) return;
      uniforms.uTime.value += Math.min(clock.getDelta(), 0.05);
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
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(canvas.width, canvas.height);
      if (prefersReduced) renderFrame();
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
      uniforms.uTime.value = 12;
      renderFrame();
    } else {
      document.addEventListener("visibilitychange", onVisibility);
      syncRunning();
    }

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [intensity, lite]);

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
