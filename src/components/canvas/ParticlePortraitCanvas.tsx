"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface ParticlePortraitCanvasProps {
  imageSrc: string;
  alt: string;
  replayKey?: number;
}

export default function ParticlePortraitCanvas({
  imageSrc,
  alt,
  replayKey = 0,
}: ParticlePortraitCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const replayFnRef = useRef<(() => void) | null>(null);
  const [fallback, setFallback] = useState(false);

  // Trigger replay smoothly when user clicks the replay control
  useEffect(() => {
    if (replayKey > 0) {
      replayFnRef.current?.();
    }
  }, [replayKey]);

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

    const baseFov = 40;
    const camera = new THREE.PerspectiveCamera(baseFov, 1, 0.1, 100);
    camera.position.z = 5.1;

    // Expand WebGL canvas far beyond the 460x460 box so particles stream in from
    // across the entire screen with ZERO visible rectangular edge or clip box!
    const canvasEl = renderer.domElement;
    canvasEl.style.position = "absolute";
    canvasEl.style.pointerEvents = "none";

    const updateCanvasSize = () => {
      const boxW = Math.max(container.clientWidth || 460, 1);
      const boxH = Math.max(container.clientHeight || 460, 1);
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const padX = Math.round(vw * 0.52);
      const padY = Math.round(Math.min(vh * 0.42, 340));
      const totalW = boxW + padX * 2;
      const totalH = boxH + padY * 2;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(totalW, totalH, false);

      canvasEl.style.width = `${totalW}px`;
      canvasEl.style.height = `${totalH}px`;
      canvasEl.style.left = `-${padX}px`;
      canvasEl.style.top = `-${padY}px`;

      // Exact FOV compensation so the portrait stays the exact pixel size of boxW x boxH!
      const tanHalfBase = Math.tan(THREE.MathUtils.degToRad(baseFov / 2));
      const newHalfRad = Math.atan(tanHalfBase * (totalH / boxH));
      camera.fov = THREE.MathUtils.radToDeg(newHalfRad * 2);
      camera.aspect = totalW / totalH;
      camera.updateProjectionMatrix();
    };

    updateCanvasSize();
    renderer.setClearColor(0x000000, 0);
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();
    const faceGroup = new THREE.Group();
    scene.add(faceGroup);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let portraitGeo: THREE.BufferGeometry | null = null;
    let portraitMat: THREE.ShaderMaterial | null = null;
    let starGeo: THREE.BufferGeometry | null = null;
    let starMat: THREE.ShaderMaterial | null = null;
    let isDisposed = false;
    let isVisible = false;
    let hasTriggeredAssembly = prefersReducedMotion;
    let assemblyStartTime = 0;
    let animId = 0;

    const triggerAssembly = () => {
      if (prefersReducedMotion) return;
      hasTriggeredAssembly = true;
      assemblyStartTime = performance.now();
    };
    replayFnRef.current = triggerAssembly;

    // Subtle deep-space dust floating around the borderless portrait
    const starCount = 160;
    const starPos = new Float32Array(starCount * 3);
    const starRand = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 9.5;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 7.2;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 3.5 - 1.1;
      starRand[i] = Math.random();
    }
    starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aRandom", new THREE.BufferAttribute(starRand, 1));
    starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: `
        attribute float aRandom;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.35 + aRandom * 6.28) * 0.05;
          p.y += cos(uTime * 0.28 + aRandom * 6.28) * 0.05;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (1.1 + aRandom * 2.1) * uPixelRatio;
          vAlpha = 0.08 + 0.16 * sin(uTime * 1.1 + aRandom * 6.28);
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d) * vAlpha;
          gl_FragColor = vec4(0.88, 0.89, 0.92, a);
        }
      `,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;
    img.onload = () => {
      if (isDisposed) return;

      const sampleSize = 230;
      const off = document.createElement("canvas");
      off.width = sampleSize;
      off.height = sampleSize;
      const ctx = off.getContext("2d");
      if (!ctx) {
        setFallback(true);
        return;
      }

      ctx.clearRect(0, 0, sampleSize, sampleSize);
      const ratio = img.width / img.height;
      let drawW = sampleSize;
      let drawH = sampleSize;
      let ox = 0;
      let oy = 0;
      if (ratio > 1) {
        drawH = sampleSize / ratio;
        oy = (sampleSize - drawH) / 2;
      } else {
        drawW = sampleSize * ratio;
        ox = (sampleSize - drawW) / 2;
      }
      ctx.drawImage(img, ox, oy, drawW, drawH);

      const data = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

      const positions: number[] = [];
      const origins: number[] = [];
      const scattered: number[] = [];
      const delays: number[] = [];
      const colors: number[] = [];
      const sizes: number[] = [];
      const randoms: number[] = [];

      const scale = 3.6;
      const faceCx = -0.025;
      const faceCy = 0.08;

      const applyContrast = (v: number, factor: number) =>
        THREE.MathUtils.clamp((v - 0.5) * factor + 0.5, 0, 1);

      for (let y = 0; y < sampleSize; y++) {
        for (let x = 0; x < sampleSize; x++) {
          const i = (y * sampleSize + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          if (a < 95) continue;
          if (r > 246 && g > 246 && b > 246) continue;

          const nx = x / sampleSize - 0.5;
          const ny = -(y / sampleSize - 0.5);
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          const bottomFade = THREE.MathUtils.smoothstep(ny, -0.49, -0.33);
          if (bottomFade < 0.05) continue;

          // Gentle natural portrait relief (no bulging sphere)
          const dx = (nx - faceCx) / 0.28;
          const dy = (ny - faceCy) / 0.34;
          const faceDome = Math.exp(-(dx * dx + dy * dy)) * 0.075;
          const chestDx = nx / 0.45;
          const chestDy = (ny + 0.26) / 0.32;
          const chestDome = Math.exp(-(chestDx * chestDx + chestDy * chestDy)) * 0.028;
          const nz = faceDome + chestDome + lum * 0.022;

          const jx = (Math.random() - 0.5) * 0.0018;
          const jy = (Math.random() - 0.5) * 0.0018;
          const oxPos = (nx + jx) * scale;
          const oyPos = (ny - 0.02 + jy) * scale;
          const ozPos = nz * scale;

          positions.push(oxPos, oyPos, ozPos);
          origins.push(oxPos, oyPos, ozPos);

          // Creative scatter positions spanning ALL corners of the screen (with right-biased sweep!)
          const angle = Math.random() * Math.PI * 2;
          const dist = 3.2 + Math.random() * 6.4;
          const sx = Math.cos(angle) * dist * 1.45 + 0.9;
          const sy = Math.sin(angle) * dist * 0.78;
          const sz = (Math.random() - 0.25) * 5.2;
          scattered.push(sx, sy, sz);

          // Staggered 3-wave choreography:
          // Shoulders/suit arrive first from bottom -> outer contour -> crisp face features lock in last!
          const isFace = Math.hypot(dx, dy) < 1.1;
          const waveDelay = isFace
            ? 0.22 + Math.random() * 0.22
            : 0.0 + (1 - bottomFade) * 0.14 + Math.random() * 0.18;
          delays.push(waveDelay);

          const contrast = isFace ? 1.12 : 1.04;
          const brightness = (isFace ? 1.06 : 0.96) * bottomFade;
          colors.push(
            applyContrast((r / 255) * brightness, contrast),
            applyContrast((g / 255) * brightness, contrast),
            applyContrast((b / 255) * brightness, contrast)
          );

          sizes.push(isFace ? 2.15 : 2.08);
          randoms.push(Math.random());
        }
      }

      portraitGeo = new THREE.BufferGeometry();
      portraitGeo.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
      );
      portraitGeo.setAttribute(
        "aOrigin",
        new THREE.Float32BufferAttribute(origins, 3)
      );
      portraitGeo.setAttribute(
        "aScatter",
        new THREE.Float32BufferAttribute(scattered, 3)
      );
      portraitGeo.setAttribute(
        "aDelay",
        new THREE.Float32BufferAttribute(delays, 1)
      );
      portraitGeo.setAttribute(
        "aColor",
        new THREE.Float32BufferAttribute(colors, 3)
      );
      portraitGeo.setAttribute(
        "aSize",
        new THREE.Float32BufferAttribute(sizes, 1)
      );
      portraitGeo.setAttribute(
        "aRandom",
        new THREE.Float32BufferAttribute(randoms, 1)
      );

      portraitMat = new THREE.ShaderMaterial({
        transparent: true,
        depthTest: true,
        depthWrite: true,
        uniforms: {
          uTime: { value: 0 },
          uAssemble: { value: prefersReducedMotion ? 1.0 : 0.0 },
          uPixelRatio: { value: dpr },
          uHoverPos: { value: new THREE.Vector3(99, 99, 0) },
          uHoverStrength: { value: 0 },
        },
        vertexShader: `
          attribute vec3 aOrigin;
          attribute vec3 aScatter;
          attribute float aDelay;
          attribute vec3 aColor;
          attribute float aSize;
          attribute float aRandom;

          uniform float uTime;
          uniform float uAssemble;
          uniform float uPixelRatio;
          uniform vec3 uHoverPos;
          uniform float uHoverStrength;

          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            // Staggered cubic ease-out so shoulders -> silhouette -> face materialize in sequence
            float localT = clamp((uAssemble - aDelay) / max(1.0 - aDelay, 0.01), 0.0, 1.0);
            float ease = 1.0 - pow(1.0 - localT, 3.0);

            // Graceful curved spiral twist as starlight sweeps in from across the screen
            float swirl = (1.0 - ease) * (1.35 + aRandom * 1.15) * (aRandom > 0.5 ? 1.0 : -1.0);
            float cs = cos(swirl);
            float sn = sin(swirl);
            vec3 startPos = aScatter;
            startPos.xy = vec2(
              startPos.x * cs - startPos.y * sn,
              startPos.x * sn + startPos.y * cs
            );

            vec3 pos = mix(startPos, aOrigin, ease);

            // Alive gentle shimmer once assembled
            pos.z += sin(uTime * 0.9 + aRandom * 6.28) * 0.004 * ease;

            // Gentle calm ripple under cursor
            vec4 worldPos = modelMatrix * vec4(pos, 1.0);
            float dist = length(worldPos.xy - uHoverPos.xy);
            float influence = pow(smoothstep(0.55, 0.0, dist), 1.6) * uHoverStrength * ease;
            vec2 dir = dist > 0.001 ? normalize(worldPos.xy - uHoverPos.xy) : vec2(0.0, 1.0);
            worldPos.xy += dir * influence * 0.04;
            worldPos.z += influence * 0.06;

            vec4 mvPosition = viewMatrix * worldPos;
            gl_Position = projectionMatrix * mvPosition;

            float arrivalScale = mix(1.45, 1.0, ease);
            gl_PointSize = aSize * uPixelRatio * (6.1 / -mvPosition.z) * arrivalScale * (1.0 + influence * 0.12);

            // Creative color morph: particles arrive as glowing starlight (silver/violet/cyan)
            // then seamlessly reveal your true natural colors as they lock in!
            vec3 starTint = mix(vec3(0.86, 0.88, 0.92), vec3(0.96, 0.97, 1.0), fract(aRandom * 7.3));
            vec3 baseColor = mix(starTint, aColor, smoothstep(0.32, 0.94, localT));

            float sweepLine = mix(-2.2, 2.0, clamp((uAssemble - 0.58) / 0.42, 0.0, 1.0));
            float sweepGlow = exp(-pow((aOrigin.y - sweepLine) * 3.8, 2.0)) *
              smoothstep(0.55, 0.72, uAssemble) * (1.0 - smoothstep(0.90, 1.0, uAssemble)) * 0.35;

            vColor = mix(min(baseColor + vec3(sweepGlow), vec3(1.0)), vec3(0.95, 0.96, 0.98), influence * 0.2);
            vAlpha = smoothstep(0.0, 0.22, localT);
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float d = length(uv);
            if (d > 0.48) discard;
            float soft = smoothstep(0.48, 0.14, d);
            gl_FragColor = vec4(vColor, soft * vAlpha);
          }
        `,
      });

      const points = new THREE.Points(portraitGeo, portraitMat);
      faceGroup.add(points);

      // If section is already in view when image finishes loading, start immediately!
      if (isVisible && !hasTriggeredAssembly) {
        triggerAssembly();
      }
    };

    img.onerror = () => {
      if (!isDisposed) setFallback(true);
    };

    // Static portrait — body and face stay firmly in place; cursor gently ripples nearby particles
    let isHovering = false;
    const hoverTarget = new THREE.Vector2(99, 99);
    const hoverCurrent = new THREE.Vector2(99, 99);
    let hoverStrengthCurrent = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const planeH = 2 * Math.tan(THREE.MathUtils.degToRad(baseFov / 2)) * camera.position.z;
      const planeW = planeH * (rect.width / rect.height);
      hoverTarget.set(nx * (planeW / 2), ny * (planeH / 2));
    };

    const onPointerEnter = () => {
      isHovering = true;
    };

    const onPointerLeave = () => {
      isHovering = false;
    };

    const onResize = () => {
      updateCanvasSize();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !hasTriggeredAssembly) {
          triggerAssembly();
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(container);

    container.addEventListener("pointerenter", onPointerEnter);
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    const assemblyDurationMs = 1750;

    const render = () => {
      animId = requestAnimationFrame(render);
      if (!isVisible || document.hidden) return;

      const t = prefersReducedMotion ? 0 : clock.getElapsedTime();
      if (starMat) starMat.uniforms.uTime.value = t;

      let assemble = prefersReducedMotion ? 1.0 : 0.0;
      if (hasTriggeredAssembly && !prefersReducedMotion) {
        assemble = Math.min(
          Math.max((performance.now() - assemblyStartTime) / assemblyDurationMs, 0),
          1
        );
      }

      hoverCurrent.lerp(hoverTarget, 0.06);
      const targetStrength = isHovering && assemble > 0.85 ? 1 : 0;
      hoverStrengthCurrent += (targetStrength - hoverStrengthCurrent) * 0.05;

      if (portraitMat) {
        portraitMat.uniforms.uTime.value = t;
        portraitMat.uniforms.uAssemble.value = assemble;
        portraitMat.uniforms.uHoverPos.value.set(hoverCurrent.x, hoverCurrent.y, 0);
        portraitMat.uniforms.uHoverStrength.value = hoverStrengthCurrent;
      }

      renderer.render(scene, camera);
    };
    render();

    return () => {
      isDisposed = true;
      replayFnRef.current = null;
      cancelAnimationFrame(animId);
      observer.disconnect();
      container.removeEventListener("pointerenter", onPointerEnter);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      portraitGeo?.dispose();
      portraitMat?.dispose();
      starGeo?.dispose();
      starMat?.dispose();
      renderer.dispose();
      if (container.contains(canvasEl)) {
        container.removeChild(canvasEl);
      }
    };
  }, [imageSrc]);

  if (fallback) {
    return (
      <div className="relative w-full aspect-square max-w-[460px] mx-auto flex items-end justify-center">
        <img
          src={imageSrc}
          alt={alt}
          className="w-[88%] h-auto object-contain drop-shadow-[0_0_40px_rgba(155,135,245,0.28)]"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={alt}
      className="relative w-full aspect-square max-w-[460px] mx-auto select-none overflow-visible"
    />
  );
}
