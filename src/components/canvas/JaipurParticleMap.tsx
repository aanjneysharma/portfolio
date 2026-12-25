"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// Accurate official outline of India including complete Jammu & Kashmir and Ladakh [lon, lat]
const INDIA_OUTLINE: [number, number][] = [
  // Complete Jammu & Kashmir + Ladakh northern crown (west to east)
  [73.55, 32.85], [73.68, 33.42], [73.52, 34.10], [73.82, 34.62],
  [74.18, 35.15], [73.92, 35.72], [72.62, 36.02], [72.82, 36.68],
  [73.90, 36.98], [74.68, 37.08], [75.60, 36.88], [76.22, 36.42],
  [76.82, 35.98], [77.65, 35.62], [78.48, 35.88], [79.15, 35.82],
  [79.75, 35.22], [79.88, 34.48], [79.32, 33.82], [78.92, 33.15],
  [79.42, 32.55], [79.15, 31.95], [78.98, 31.42],
  // Uttarakhand & Nepal border
  [79.72, 30.88], [80.42, 30.42], [80.98, 29.85], [80.22, 29.25],
  [80.25, 28.82], [81.08, 28.62], [82.05, 28.05], [83.35, 27.45],
  [84.65, 27.32], [85.82, 26.82], [87.12, 26.42], [88.08, 26.62],
  // Sikkim & Bhutan border
  [88.18, 27.42], [88.58, 27.98], [88.95, 27.48], [88.92, 26.95],
  [89.82, 26.85], [91.15, 26.92], [92.08, 26.88],
  // Arunachal Pradesh & eastern border
  [91.72, 27.48], [92.35, 27.92], [93.55, 28.48], [94.72, 29.15],
  [95.85, 29.38], [96.65, 28.98], [97.38, 28.18], [97.02, 27.28],
  [96.22, 26.98], [95.48, 26.62], [94.95, 25.88], [94.68, 24.92],
  [94.28, 23.95], [93.45, 23.38], [93.12, 22.12], [92.75, 21.98],
  [92.32, 22.88], [92.25, 23.75],
  // Tripura & Meghalaya / Bangladesh border
  [91.92, 23.22], [91.42, 22.95], [91.18, 23.68], [91.85, 24.32],
  [92.42, 24.92], [91.45, 25.22], [90.15, 25.22], [89.85, 25.72],
  [89.62, 26.18], [88.88, 26.35], [88.32, 25.92], [88.95, 25.18],
  [88.62, 24.18], [88.95, 22.65], [88.92, 21.62],
  // East coast down to Kanyakumari
  [88.08, 21.58], [87.12, 21.48], [86.88, 20.55], [85.85, 19.82],
  [84.62, 19.05], [83.32, 17.72], [82.22, 16.72], [81.08, 15.88],
  [80.28, 14.88], [80.28, 13.08], [79.88, 11.72], [79.82, 10.28],
  [79.12, 9.28], [78.18, 8.78], [77.54, 8.08],
  // West coast up to Gujarat
  [76.82, 8.58], [76.22, 9.95], [75.78, 11.25], [74.98, 12.82],
  [74.28, 14.62], [73.68, 16.25], [73.08, 17.95], [72.82, 19.12],
  [72.72, 20.92], [72.62, 21.85], [71.82, 21.48], [71.02, 20.78],
  [69.72, 21.52], [68.98, 22.28], [69.95, 22.88], [70.65, 23.08],
  [69.25, 23.18], [68.22, 23.62], [68.92, 24.08], [70.12, 24.28],
  [70.95, 24.55],
  // Rajasthan & Punjab western border back up to J&K
  [70.35, 25.42], [69.52, 26.88], [70.18, 27.68], [71.32, 28.42],
  [72.65, 29.22], [73.55, 29.98], [73.92, 30.35], [74.38, 31.18],
  [74.55, 31.95], [74.28, 32.55], [73.55, 32.85],
];

// Accurate outline of Rajasthan [lon, lat]
const RAJASTHAN_OUTLINE: [number, number][] = [
  [73.88, 30.18], [74.95, 29.85], [75.85, 29.22], [76.62, 28.58],
  [77.42, 27.82], [78.18, 26.88], [77.82, 26.18], [76.95, 25.45],
  [76.85, 24.52], [76.02, 24.08], [75.05, 24.12], [74.35, 23.08],
  [73.68, 23.58], [72.68, 24.38], [71.82, 24.58], [70.95, 24.55],
  [70.35, 25.42], [69.52, 26.88], [70.18, 27.68], [71.32, 28.42],
  [72.65, 29.22], [73.55, 29.98], [73.88, 30.18],
];

// Subtle island clusters for completeness (Andaman & Nicobar + Lakshadweep)
const ISLAND_POINTS: [number, number][] = [
  // Andaman & Nicobar
  [92.85, 13.4], [92.75, 12.8], [92.68, 12.1], [92.58, 11.4],
  [92.65, 10.6], [92.78, 9.2], [93.15, 8.2], [93.78, 7.1],
  // Lakshadweep
  [72.62, 11.05], [72.68, 10.62], [72.78, 10.2], [73.02, 9.75],
  [72.92, 8.32],
];

// Jaipur exact coordinates
const JAIPUR_LON = 75.7873;
const JAIPUR_LAT = 26.9124;

function pointInPolygon(x: number, y: number, poly: [number, number][]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export default function JaipurParticleMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const replayFnRef = useRef<(() => void) | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 500;
    const isMobile = width < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, -1.35, isMobile ? 12.2 : 9.8);
    camera.lookAt(0, 0.12, 0);

    const mapGroup = new THREE.Group();
    scene.add(mapGroup);

    const centerLon = 82.0;
    const centerLat = 22.8;
    const scaleX = 0.22;
    const scaleY = 0.22;

    const project = (lon: number, lat: number): [number, number] => [
      (lon - centerLon) * scaleX,
      (lat - centerLat) * scaleY,
    ];

    const [jx, jy] = project(JAIPUR_LON, JAIPUR_LAT);

    const positions: number[] = [];
    const origins: number[] = [];
    const scattered: number[] = [];
    const alphas: number[] = [];
    const sizes: number[] = [];
    const randoms: number[] = [];
    const isRajFlags: number[] = [];

    const pushDot = (
      x: number,
      y: number,
      z: number,
      alpha: number,
      size: number,
      rajFlag: number
    ) => {
      positions.push(x, y, z);
      origins.push(x, y, z);

      const angle = Math.random() * Math.PI * 2;
      const dist = 3.2 + Math.random() * 5.2;
      scattered.push(
        x + Math.cos(angle) * dist,
        y + Math.sin(angle) * dist * 0.72,
        z + (Math.random() - 0.3) * 3.8
      );

      alphas.push(alpha);
      sizes.push(size);
      randoms.push(Math.random());
      isRajFlags.push(rajFlag);
    };

    // 1. Interior dot matrix across India (including full J&K & Ladakh)
    const step = isMobile ? 0.48 : 0.35;
    for (let lat = 7.8; lat <= 37.2; lat += step) {
      for (let lon = 68.0; lon <= 97.6; lon += step) {
        if (!pointInPolygon(lon, lat, INDIA_OUTLINE)) continue;
        const inRaj = pointInPolygon(lon, lat, RAJASTHAN_OUTLINE);

        const [x, y] = project(lon, lat);
        const jxOff = (Math.random() - 0.5) * 0.036;
        const jyOff = (Math.random() - 0.5) * 0.036;
        const z = inRaj
          ? 0.22 + (Math.random() - 0.5) * 0.03
          : (Math.random() - 0.5) * 0.03;

        pushDot(
          x + jxOff,
          y + jyOff,
          z,
          inRaj ? 0.72 + Math.random() * 0.22 : 0.26 + Math.random() * 0.16,
          inRaj ? 2.0 + Math.random() * 0.55 : 1.35 + Math.random() * 0.5,
          inRaj ? 1.0 : 0.0
        );
      }
    }

    // 2. Crisp particle outlines for India & elevated Rajasthan
    const addBorderParticles = (
      poly: [number, number][],
      density: number,
      zLevel: number,
      alphaVal: number,
      sizeVal: number,
      rajFlag: number
    ) => {
      for (let i = 0; i < poly.length - 1; i++) {
        const [x1, y1] = project(poly[i][0], poly[i][1]);
        const [x2, y2] = project(poly[i + 1][0], poly[i + 1][1]);
        const segLen = Math.hypot(x2 - x1, y2 - y1);
        const count = Math.max(2, Math.ceil(segLen * density));
        for (let k = 0; k < count; k++) {
          const t = k / count;
          pushDot(
            x1 + (x2 - x1) * t,
            y1 + (y2 - y1) * t,
            zLevel + (Math.random() - 0.5) * 0.015,
            alphaVal,
            sizeVal,
            rajFlag
          );
        }
      }
    };

    addBorderParticles(INDIA_OUTLINE, 24, 0.04, 0.76, 1.95, 0.0);
    addBorderParticles(RAJASTHAN_OUTLINE, 32, 0.24, 1.0, 2.4, 1.0);

    // 3. Andaman & Nicobar + Lakshadweep islands
    for (const [lon, lat] of ISLAND_POINTS) {
      const [ix, iy] = project(lon, lat);
      pushDot(ix, iy, 0.04, 0.72, 1.9, 0.0);
      pushDot(ix + 0.03, iy - 0.02, 0.04, 0.45, 1.4, 0.0);
    }

    const mapGeo = new THREE.BufferGeometry();
    mapGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    mapGeo.setAttribute("aOrigin", new THREE.Float32BufferAttribute(origins, 3));
    mapGeo.setAttribute("aScatter", new THREE.Float32BufferAttribute(scattered, 3));
    mapGeo.setAttribute("aAlpha", new THREE.Float32BufferAttribute(alphas, 1));
    mapGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
    mapGeo.setAttribute("aRandom", new THREE.Float32BufferAttribute(randoms, 1));
    mapGeo.setAttribute("aIsRaj", new THREE.Float32BufferAttribute(isRajFlags, 1));

    const mapMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAssemble: { value: prefersReducedMotion ? 1.0 : 0.0 },
        uPixelRatio: { value: dpr },
        uJaipur: { value: new THREE.Vector2(jx, jy) },
      },
      vertexShader: `
        attribute vec3 aOrigin;
        attribute vec3 aScatter;
        attribute float aAlpha;
        attribute float aSize;
        attribute float aRandom;
        attribute float aIsRaj;

        uniform float uTime;
        uniform float uAssemble;
        uniform float uPixelRatio;
        uniform vec2 uJaipur;

        varying float vAlpha;
        varying float vBoost;

        void main() {
          // Staggered smooth assembly animation when scrolling into the Location section
          float delay = aRandom * 0.25 + (1.0 - aIsRaj) * 0.08;
          float localT = clamp((uAssemble - delay) / max(1.0 - delay, 0.01), 0.0, 1.0);
          float ease = 1.0 - pow(1.0 - localT, 3.0);

          vec3 p = mix(aScatter, aOrigin, ease);
          p.z += sin(uTime * 0.8 + aRandom * 6.28) * 0.016 * ease;

          // Expanding live radar sonar wave radiating out from Jaipur across India!
          float distFromJaipur = length(aOrigin.xy - uJaipur);
          float waveRadius = mod(uTime * 1.45, 7.2);
          float waveHit = exp(-pow((distFromJaipur - waveRadius) * 3.4, 2.0)) *
            (1.0 - waveRadius / 7.2) * ease;

          p.z += waveHit * 0.22;

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;

          float arrivalScale = mix(1.45, 1.0, ease);
          gl_PointSize = aSize * uPixelRatio * (8.5 / -mv.z) * arrivalScale * (1.0 + waveHit * 0.55);

          float twinkle = 0.82 + 0.18 * sin(uTime * 1.4 + aRandom * 6.28);
          float arrivalAlpha = smoothstep(0.0, 0.25, localT);
          vAlpha = clamp((aAlpha * twinkle + waveHit * 0.62) * arrivalAlpha, 0.0, 1.0);
          vBoost = waveHit;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying float vBoost;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float glow = pow(smoothstep(0.5, 0.04, d), 1.32);
          vec3 col = mix(vec3(0.90, 0.91, 0.94), vec3(1.0, 1.0, 1.0), vBoost);
          gl_FragColor = vec4(col, glow * vAlpha);
        }
      `,
    });

    mapGroup.add(new THREE.Points(mapGeo, mapMat));

    // 4. Pulsing beacon pin directly on Jaipur (75.7873° E, 26.9124° N)
    const beaconPos = new Float32Array([jx, jy, 0.30]);
    const beaconGeo = new THREE.BufferGeometry();
    beaconGeo.setAttribute("position", new THREE.BufferAttribute(beaconPos, 3));

    const beaconMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAssemble: { value: prefersReducedMotion ? 1.0 : 0.0 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uAssemble;
        uniform float uPixelRatio;
        varying float vPulse;
        varying float vShow;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vPulse = 0.5 + 0.5 * sin(uTime * 2.6);
          vShow = smoothstep(0.65, 0.98, uAssemble);
          gl_PointSize = (30.0 + vPulse * 18.0) * uPixelRatio * (8.5 / -mv.z);
        }
      `,
      fragmentShader: `
        varying float vPulse;
        varying float vShow;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float core = smoothstep(0.14, 0.0, d);
          float ring = smoothstep(0.055, 0.0, abs(d - (0.24 + vPulse * 0.16))) * (1.0 - vPulse * 0.55);
          float ring2 = smoothstep(0.04, 0.0, abs(d - 0.18)) * 0.4;
          gl_FragColor = vec4(1.0, 1.0, 1.0, clamp(core + ring * 0.8 + ring2, 0.0, 1.0) * vShow);
        }
      `,
    });
    mapGroup.add(new THREE.Points(beaconGeo, beaconMat));

    // Rising vertical pointer stem & floating dot
    const stemPts = [
      new THREE.Vector3(jx, jy, 0.24),
      new THREE.Vector3(jx, jy, 0.95),
    ];
    const stemGeo = new THREE.BufferGeometry().setFromPoints(stemPts);
    const stemMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
    });
    mapGroup.add(new THREE.Line(stemGeo, stemMat));

    const tipGeo = new THREE.BufferGeometry();
    tipGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([jx, jy, 0.95]), 3)
    );
    const tipMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.12,
      transparent: true,
      opacity: 0,
    });
    mapGroup.add(new THREE.Points(tipGeo, tipMat));

    mapGroup.rotation.x = -0.28;

    let targetRotY = 0;
    let targetRotX = -0.28;
    let isVisible = false;
    let hasTriggered = prefersReducedMotion;
    let assemblyStart = 0;
    let animId = 0;

    const triggerAssembly = () => {
      if (prefersReducedMotion) return;
      hasTriggered = true;
      assemblyStart = performance.now();
    };
    replayFnRef.current = triggerAssembly;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRotY = THREE.MathUtils.clamp(nx * 0.2, -0.22, 0.22);
      targetRotX = -0.28 + THREE.MathUtils.clamp(-ny * 0.1, -0.12, 0.12);
    };

    const onPointerLeave = () => {
      targetRotY = 0;
      targetRotX = -0.28;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1000;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 12.2 : 9.8;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !hasTriggered) {
          triggerAssembly();
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(container);

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    const assemblyDurationMs = 1850;

    const render = () => {
      animId = requestAnimationFrame(render);
      if (!isVisible || document.hidden) return;

      const t = prefersReducedMotion ? 0 : clock.getElapsedTime();
      let assemble = prefersReducedMotion ? 1.0 : 0.0;
      if (hasTriggered && !prefersReducedMotion) {
        assemble = Math.min(
          Math.max((performance.now() - assemblyStart) / assemblyDurationMs, 0),
          1
        );
      }

      mapMat.uniforms.uTime.value = t;
      mapMat.uniforms.uAssemble.value = assemble;
      beaconMat.uniforms.uTime.value = t;
      beaconMat.uniforms.uAssemble.value = assemble;

      const pinFade = THREE.MathUtils.smoothstep(assemble, 0.65, 0.98);
      stemMat.opacity = pinFade * 0.6;
      tipMat.opacity = pinFade * 0.95;

      mapGroup.rotation.y += (targetRotY - mapGroup.rotation.y) * 0.05;
      mapGroup.rotation.x += (targetRotX - mapGroup.rotation.x) * 0.05;

      renderer.render(scene, camera);
    };
    render();

    return () => {
      replayFnRef.current = null;
      cancelAnimationFrame(animId);
      observer.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      mapGeo.dispose();
      mapMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      stemGeo.dispose();
      stemMat.dispose();
      tipGeo.dispose();
      tipMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className="w-full h-[380px] flex items-center justify-center border border-[var(--color-border)] rounded-[6px] bg-[var(--color-bg-elevated)] font-mono-hud text-xs text-[var(--color-muted)]">
        Jaipur, Rajasthan, India · 26.9124° N, 75.7873° E
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Interactive animated particle map of India including Jammu and Kashmir and Ladakh, highlighting Rajasthan and pointing to Jaipur"
      className="relative w-full h-[420px] sm:h-[520px] overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]"
    >
      {/* Minimal monochrome coordinate HUD */}
      <div className="pointer-events-none absolute top-4 left-4 sm:top-5 sm:left-5 z-10 space-y-1">
        <p className="font-mono-hud text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg)]">
          Jaipur · Rajasthan · India
        </p>
        <p className="font-mono-hud text-[10px] tracking-[0.14em] text-[var(--color-muted)]">
          26.9124° N · 75.7873° E
        </p>
      </div>

      <button
        type="button"
        onClick={() => replayFnRef.current?.()}
        className="absolute top-4 right-4 sm:top-5 sm:right-5 z-10 font-mono-hud text-[10px] uppercase tracking-[0.16em] text-[var(--color-muted)] hover:text-[var(--color-fg)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 rounded-[6px] transition-colors cursor-pointer"
      >
        replay
      </button>

      <div className="pointer-events-none absolute bottom-4 left-4 sm:bottom-5 sm:left-5 z-10 flex items-center gap-4 font-mono-hud text-[10px] text-[var(--color-subtle)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-[var(--color-fg)] inline-block" />
          Jaipur Beacon
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-[var(--color-muted)] inline-block" />
          Rajasthan
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-4 right-4 sm:bottom-5 sm:right-5 z-10 font-mono-hud text-[10px] tracking-[0.12em] text-[var(--color-subtle)]">
        move cursor to tilt map
      </div>
    </div>
  );
}
