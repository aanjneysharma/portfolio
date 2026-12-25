"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface ParticleHeroCanvasProps {
  text: string;
}

export default function ParticleHeroCanvas({ text }: ParticleHeroCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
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

    const getSize = () => ({
      w: Math.max(container.clientWidth || window.innerWidth, 1),
      h: Math.max(container.clientHeight || window.innerHeight, 1),
    });

    let { w: width, h: height } = getSize();
    const isMobile = width < 768;

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);

    // Compute camera distance & upward Y offset so the assembled name ALWAYS sits
    // cleanly in the upper-middle band above the bottom intro block — while particles
    // fly in across the ENTIRE viewport with zero rectangular clipping!
    const getTextWorldSize = (w: number) =>
      w < 768 ? { tw: 6.2, th: 3.5 } : { tw: 8.2, th: 3.8 };

    let targetOffsetY = 0;

    const fitCamera = (w: number, h: number) => {
      const mobile = w < 768;
      const { tw, th } = getTextWorldSize(w);
      const aspect = w / h;
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const tanHalf = Math.tan(vFov / 2);

      // Reserve bottom ~36% (mobile ~40%) for intro text + buttons
      const usableHeightFactor = mobile ? 0.44 : 0.48;
      const distForHeight = (th * 0.52) / (tanHalf * usableHeightFactor);
      const distForWidth = (tw * 0.62) / (tanHalf * aspect);

      camera.aspect = aspect;
      camera.position.z = Math.max(distForHeight, distForWidth, 7.6);
      camera.updateProjectionMatrix();

      // Compute visible frustum height at z = 0 and lift the name into the upper band
      const planeH = 2 * tanHalf * camera.position.z;
      targetOffsetY = planeH * (mobile ? 0.14 : 0.13);
    };
    fitCamera(width, height);

    const buildTextParticles = (w: number, h: number) => {
      const mobile = w < 768;
      const off = document.createElement("canvas");
      const offW = mobile ? 760 : 1120;
      const offH = mobile ? 430 : 520;
      off.width = offW;
      off.height = offH;
      const ctx = off.getContext("2d");
      if (!ctx) return null;

      ctx.clearRect(0, 0, offW, offH);
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const rawWords = text.trim().split(/\s+/);
      const formatWord = (word: string) =>
        word.length > 0
          ? word[0].toUpperCase() + word.slice(1).toLowerCase()
          : word;
      const words = rawWords.map(formatWord);

      const fontSize = mobile ? 150 : 210;
      ctx.font = `700 ${fontSize}px "Space Grotesk", system-ui, sans-serif`;

      if (words.length >= 2) {
        ctx.fillText(words[0], offW / 2, offH * 0.31);
        ctx.fillText(words.slice(1).join(" "), offW / 2, offH * 0.69);
      } else {
        ctx.fillText(words.join(" "), offW / 2, offH / 2);
      }

      const imgData = ctx.getImageData(0, 0, offW, offH).data;
      const step = 3;

      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const planeH = 2 * Math.tan(vFov / 2) * camera.position.z;
      const planeW = planeH * (w / h);

      const positions: number[] = [];
      const origins: number[] = [];
      const scattered: number[] = [];
      const colors: number[] = [];
      const randoms: number[] = [];
      const sizes: number[] = [];

      const { tw: scaleX } = getTextWorldSize(w);
      const scaleY = scaleX * (offH / offW);

      for (let y = 0; y < offH; y += step) {
        for (let x = 0; x < offW; x += step) {
          const alpha = imgData[(y * offW + x) * 4 + 3];
          if (alpha > 110) {
            const jx = (Math.random() - 0.5) * 0.022;
            const jy = (Math.random() - 0.5) * 0.022;
            const ox = (x / offW - 0.5) * scaleX + jx;
            const oy = -(y / offH - 0.5) * scaleY + jy;
            const oz = (Math.random() - 0.5) * 0.14;

            origins.push(ox, oy, oz);
            positions.push(ox, oy, oz);

            // Spawn scattered particles across the ENTIRE screen (even outside every edge!)
            // so the assembly flows seamlessly from everywhere — zero visible clip line.
            const sx = (Math.random() - 0.5) * planeW * 1.38;
            const sy = (Math.random() - 0.5) * planeH * 1.42 - targetOffsetY;
            const sz = (Math.random() - 0.25) * 6.5;
            scattered.push(sx, sy, sz);

            // Crisp monochrome silver-white speckle palette (no purple/violet/indigo)
            const roll = Math.random();
            if (roll > 0.90) {
              colors.push(0.96, 0.98, 1.0);
            } else if (roll > 0.80) {
              colors.push(0.86, 0.88, 0.92);
            } else if (roll < 0.14) {
              const dim = 0.62 + Math.random() * 0.2;
              colors.push(dim, dim, dim * 1.02);
            } else {
              const v = 0.92 + Math.random() * 0.08;
              colors.push(v, v, v);
            }

            randoms.push(Math.random());
            const isSparkle = Math.random() > 0.86;
            sizes.push(
              isSparkle
                ? 3.0 + Math.random() * 1.35
                : 1.55 + Math.random() * 1.15
            );
          }
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("aOrigin", new THREE.Float32BufferAttribute(origins, 3));
      geo.setAttribute("aScatter", new THREE.Float32BufferAttribute(scattered, 3));
      geo.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
      geo.setAttribute("aRandom", new THREE.Float32BufferAttribute(randoms, 1));
      geo.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
      return geo;
    };

    const textGeo = buildTextParticles(width, height);
    if (!textGeo) {
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      setFallback(true);
      return;
    }

    const textMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uAssemble: { value: prefersReducedMotion ? 1.0 : 0.0 },
        uPixelRatio: { value: dpr },
        uMouse: { value: new THREE.Vector3(99, 99, 0) },
        uScroll: { value: 0 },
        uHoverStrength: { value: 0 },
      },
      vertexShader: `
        attribute vec3 aOrigin;
        attribute vec3 aScatter;
        attribute vec3 aColor;
        attribute float aRandom;
        attribute float aSize;

        uniform float uTime;
        uniform float uAssemble;
        uniform float uPixelRatio;
        uniform vec3 uMouse;
        uniform float uScroll;
        uniform float uHoverStrength;

        varying vec3 vColor;
        varying float vAlpha;
        varying float vBlur;

        void main() {
          // Staggered smooth cubic ease-out assembly across the whole screen
          float delay = aRandom * 0.30;
          float localT = clamp((uAssemble - delay) / (1.0 - delay), 0.0, 1.0);
          float ease = 1.0 - pow(1.0 - localT, 3.0);

          // Gentle organic swirl as particles converge from the edges
          float swirlAngle = (1.0 - ease) * (1.2 + aRandom * 1.1) * (aRandom > 0.5 ? 1.0 : -1.0);
          float cs = cos(swirlAngle);
          float sn = sin(swirlAngle);
          vec3 startPos = aScatter;
          startPos.xy = vec2(
            startPos.x * cs - startPos.y * sn,
            startPos.x * sn + startPos.y * cs
          );

          vec3 pos = mix(startPos, aOrigin, ease);

          // Subtle alive breathing shimmer
          float wave = sin(uTime * 0.95 + aRandom * 6.2831 + aOrigin.x * 0.45) * 0.015 * ease;
          float waveY = cos(uTime * 0.8 + aRandom * 6.2831 + aOrigin.y * 0.65) * 0.014 * ease;
          pos.x += wave;
          pos.y += waveY;
          pos.z += sin(uTime * 0.65 + aRandom * 10.0) * 0.04 * ease;

          // Scroll dispersion + bokeh depth drift
          float disperse = uScroll * (0.95 + aRandom * 2.1);
          pos.x += (aRandom - 0.5) * disperse * 3.4;
          pos.y += (fract(aRandom * 7.3) - 0.5) * disperse * 2.0 + uScroll * 0.7;
          pos.z += sin(aRandom * 15.0) * disperse * 1.6;

          // Gentle, calm cursor repulsion with slightly wider disturbance radius
          vec2 diff = pos.xy - uMouse.xy;
          float dist = length(diff);
          float radius = 0.92;
          float rawInf = smoothstep(radius, 0.0, dist);
          float influence = pow(rawInf, 1.6) * uHoverStrength * ease;
          vec2 dir = dist > 0.001 ? normalize(diff) : vec2(0.0, 1.0);
          pos.xy += dir * influence * 0.16;
          pos.z += influence * 0.18;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          // Grow slightly on scroll for authentic out-of-focus bokeh blur!
          float arrivalScale = mix(1.4, 1.0, ease);
          float scrollBlurScale = 1.0 + uScroll * (1.35 + aRandom * 1.1);
          gl_PointSize = aSize * uPixelRatio * (9.2 / -mvPosition.z) * arrivalScale * scrollBlurScale * (1.0 + influence * 0.12);

          // Traveling diagonal metallic/cosmic shine sweep across letters!
          float shineBand = sin((aOrigin.x * 0.55 - aOrigin.y * 0.35) - uTime * 1.35);
          float shineBoost = smoothstep(0.62, 1.0, shineBand) * 0.35 * ease;

          vec3 brightColor = min(aColor * 1.25 + vec3(shineBoost), vec3(1.0));
          vColor = mix(brightColor, vec3(0.92, 0.94, 0.98), influence * 0.35);

          float twinkle = 0.88 + 0.12 * sin(uTime * (1.5 + aRandom * 2.0) + aRandom * 6.28);
          float arrivalAlpha = smoothstep(0.0, 0.26, localT);
          float scrollFade = 1.0 - uScroll * 0.72;
          vAlpha = clamp(scrollFade * twinkle * arrivalAlpha, 0.0, 1.0);
          vBlur = clamp(uScroll * 1.15 + (1.0 - ease) * 0.35, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vBlur;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          // Bright luminous core + crisp edge when stationary, silky bokeh blur when scrolling
          float innerEdge = mix(0.20, 0.0, vBlur);
          float softPow = mix(0.88, 2.35, vBlur);
          float alpha = pow(smoothstep(0.5, innerEdge, d), softPow);
          gl_FragColor = vec4(vColor, alpha * vAlpha);
        }
      `,
    });

    // Second soft additive shine-halo + ghostly vertical echo layer matching uixmat.dev
    const haloMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: textMaterial.uniforms,
      vertexShader: `
        attribute vec3 aOrigin;
        attribute vec3 aScatter;
        attribute float aRandom;
        uniform float uTime;
        uniform float uAssemble;
        uniform float uPixelRatio;
        uniform vec3 uMouse;
        uniform float uScroll;
        uniform float uHoverStrength;
        varying float vAlpha;
        varying vec3 vTint;

        void main() {
          float delay = aRandom * 0.30;
          float localT = clamp((uAssemble - delay) / (1.0 - delay), 0.0, 1.0);
          float ease = 1.0 - pow(1.0 - localT, 3.0);

          float swirlAngle = (1.0 - ease) * (1.2 + aRandom * 1.1) * (aRandom > 0.5 ? 1.0 : -1.0);
          float cs = cos(swirlAngle);
          float sn = sin(swirlAngle);
          vec3 startPos = aScatter;
          startPos.xy = vec2(
            startPos.x * cs - startPos.y * sn,
            startPos.x * sn + startPos.y * cs
          );
          vec3 pos = mix(startPos, aOrigin, ease);

          // Ghostly vertical reflection / echo shimmer just like uixmat.dev's dim backdrop text
          float verticalEcho = (fract(aRandom * 19.7) - 0.5) * 0.52;
          pos.y += verticalEcho * ease + sin(uTime * 0.6 + aRandom * 6.28) * 0.03;
          pos.z -= 0.25;

          vec2 diff = pos.xy - uMouse.xy;
          float dist = length(diff);
          float influence = pow(smoothstep(0.92, 0.0, dist), 1.6) * uHoverStrength * ease;
          vec2 dir = dist > 0.001 ? normalize(diff) : vec2(0.0, 1.0);
          pos.xy += dir * influence * 0.14;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = (8.5 + aRandom * 4.5) * uPixelRatio * (8.4 / -mvPosition.z) * (1.0 + uScroll * 1.0);

          vTint = mix(vec3(0.85, 0.87, 0.92), vec3(0.94, 0.95, 0.98), fract(aRandom * 5.3));
          vAlpha = smoothstep(0.0, 0.4, localT) * (1.0 - uScroll * 0.82) * 0.068;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying vec3 vTint;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float glow = pow(smoothstep(0.5, 0.0, d), 2.1);
          gl_FragColor = vec4(vTint, glow * vAlpha);
        }
      `,
    });

    const textHalo = new THREE.Points(textGeo, haloMaterial);
    textHalo.position.y = targetOffsetY;
    scene.add(textHalo);

    // Subtle dim reflection overlay slightly below & behind the name for luminous depth
    const reflectionMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: textMaterial.uniforms,
      vertexShader: `
        attribute vec3 aOrigin;
        attribute vec3 aScatter;
        attribute float aRandom;
        uniform float uTime;
        uniform float uAssemble;
        uniform float uPixelRatio;
        uniform float uScroll;
        varying float vAlpha;

        void main() {
          float delay = aRandom * 0.30;
          float localT = clamp((uAssemble - delay) / (1.0 - delay), 0.0, 1.0);
          float ease = 1.0 - pow(1.0 - localT, 3.0);

          // Faint offset ghost text echo floating subtly behind the crisp letters
          vec3 pos = aOrigin * vec3(1.035, 1.055, 1.0);
          pos.y -= 0.08;
          pos.z -= 0.42;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = (2.2 + aRandom * 1.4) * uPixelRatio * (8.4 / -mvPosition.z) * (1.0 + uScroll * 1.2);

          float flicker = 0.72 + 0.28 * sin(uTime * 1.3 + aRandom * 12.0);
          vAlpha = smoothstep(0.35, 1.0, ease) * (1.0 - uScroll * 0.88) * 0.14 * flicker;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(0.88, 0.89, 0.92, g * vAlpha);
        }
      `,
    });

    const textReflection = new THREE.Points(textGeo, reflectionMat);
    textReflection.position.y = targetOffsetY;
    scene.add(textReflection);

    const textPoints = new THREE.Points(textGeo, textMaterial);
    textPoints.position.y = targetOffsetY;
    scene.add(textPoints);

    // Subtle full-screen deep-space dust
    const starCount = isMobile ? 160 : 320;
    const starPos = new Float32Array(starCount * 3);
    const starRand = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 18;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1.5;
      starRand[i] = Math.random();
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aRandom", new THREE.BufferAttribute(starRand, 1));

    const starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uScroll: { value: 0 },
      },
      vertexShader: `
        attribute float aRandom;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uScroll;
        varying float vAlpha;
        varying float vBlur;
        void main() {
          vec3 p = position;
          // Continuous drift + smooth scroll-driven parallax sweep & zoom
          p.y += mod(uTime * (0.03 + aRandom * 0.05), 12.0) - 6.0;
          p.y += uScroll * (2.4 + aRandom * 2.8);
          p.x += sin(aRandom * 18.0) * uScroll * 1.1;
          p.z += uScroll * (1.2 + aRandom * 2.2);

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float scrollSize = 1.0 + uScroll * (1.1 + aRandom * 0.9);
          gl_PointSize = (1.1 + aRandom * 2.4) * uPixelRatio * scrollSize;

          float baseAlpha = 0.12 + 0.22 * sin(uTime * (0.7 + aRandom * 1.2) + aRandom * 6.28);
          vAlpha = baseAlpha * (1.0 - uScroll * 0.55);
          vBlur = uScroll;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying float vBlur;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float pwr = mix(1.0, 2.2, vBlur);
          float a = pow(smoothstep(0.5, 0.0, d), pwr) * vAlpha;
          gl_FragColor = vec4(0.88, 0.89, 0.92, a);
        }
      `,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const targetMouse = new THREE.Vector2(99, 99);
    const currentMouse = new THREE.Vector2(99, 99);
    let hoverTarget = 0;
    let hoverCurrent = 0;
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let isVisible = true;
    let animId = 0;
    let assemblyStartTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const planeH = 2 * Math.tan(vFov / 2) * camera.position.z;
      const planeW = planeH * camera.aspect;
      targetMouse.set(nx * (planeW / 2), ny * (planeH / 2) - textPoints.position.y);
      hoverTarget = 1;
    };

    const onPointerLeave = () => {
      hoverTarget = 0;
    };

    const onScroll = () => {
      const ratio = Math.min(Math.max(window.scrollY / (window.innerHeight * 0.85), 0), 1);
      scrollTarget = ratio;
    };

    const onResize = () => {
      if (!container) return;
      const size = getSize();
      width = size.w;
      height = size.h;
      fitCamera(width, height);
      textPoints.position.y = targetOffsetY;
      textHalo.position.y = targetOffsetY;
      textReflection.position.y = targetOffsetY;
      renderer.setSize(width, height);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const resizeObserver = new ResizeObserver(() => onResize());
    resizeObserver.observe(container);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    const assemblyDurationMs = 2400;

    const renderFrame = () => {
      animId = requestAnimationFrame(renderFrame);
      if (!isVisible || document.hidden) return;

      const elapsed = prefersReducedMotion ? 0 : clock.getElapsedTime();

      if (prefersReducedMotion) {
        textMaterial.uniforms.uAssemble.value = 1.0;
      } else {
        const progress = Math.min(
          Math.max((performance.now() - assemblyStartTime) / assemblyDurationMs, 0),
          1
        );
        textMaterial.uniforms.uAssemble.value = progress;
      }

      // Calm, silky zero-gravity cursor interaction response
      currentMouse.lerp(targetMouse, 0.055);
      hoverCurrent += (hoverTarget - hoverCurrent) * 0.045;
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.1;

      textMaterial.uniforms.uTime.value = elapsed;
      textMaterial.uniforms.uMouse.value.set(currentMouse.x, currentMouse.y, 0);
      textMaterial.uniforms.uHoverStrength.value = hoverCurrent;
      textMaterial.uniforms.uScroll.value = scrollCurrent;
      starMat.uniforms.uTime.value = elapsed;
      starMat.uniforms.uScroll.value = scrollCurrent;

      camera.position.x += (currentMouse.x * 0.025 * hoverCurrent - camera.position.x) * 0.05;
      camera.position.y += (currentMouse.y * 0.02 * hoverCurrent - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const refreshed = buildTextParticles(width, height);
        if (refreshed) {
          textPoints.geometry.dispose();
          textPoints.geometry = refreshed;
          textHalo.geometry = refreshed;
          textReflection.geometry = refreshed;
          if (performance.now() - assemblyStartTime < 900) {
            assemblyStartTime = performance.now();
          }
        }
      });
    }

    renderFrame();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      textPoints.geometry.dispose();
      textMaterial.dispose();
      haloMaterial.dispose();
      reflectionMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [text]);

  if (fallback) {
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-6 -translate-y-16">
        <span className="text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight text-white/95 text-center leading-[0.95]">
          {text}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full"
    />
  );
}
