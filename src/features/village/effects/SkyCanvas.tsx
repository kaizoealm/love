"use client";

import { useEffect, useRef } from "react";

interface SkyCanvasProps {
  litLevel: number;
  finaleReady: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  speed: number;
  drift: number;
  sway: number;
  phase: number;
  phaseSpeed: number;
  sprite: number;
  opacity: number;
}

function createSnowSprites(): HTMLCanvasElement[] {
  return [5, 8, 12].map((size) => {
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const context = sprite.getContext("2d");
    if (!context) return sprite;
    const radius = size / 2;
    const gradient = context.createRadialGradient(radius, radius, 0, radius, radius, radius);
    gradient.addColorStop(0, "rgba(255,255,255,.92)");
    gradient.addColorStop(0.22, "rgba(238,246,255,.72)");
    gradient.addColorStop(0.62, "rgba(220,233,251,.24)");
    gradient.addColorStop(1, "rgba(211,228,251,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
    return sprite;
  });
}

export default function SkyCanvas({ litLevel, finaleReady }: SkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneState = useRef({ litLevel, finaleReady });
  sceneState.current = { litLevel, finaleReady };

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    const sprites = createSnowSprites();
    const initialRect = canvas.getBoundingClientRect();
    let width = initialRect.width || window.innerWidth;
    let height = initialRect.height || window.innerHeight;
    let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const flakes: Snowflake[] = Array.from({ length: 92 }, (_, index) => {
      const depth = index < 30 ? 0 : index < 66 ? 1 : 2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        speed: [13, 27, 44][depth] + Math.random() * [7, 12, 18][depth],
        drift: (Math.random() - 0.5) * [5, 9, 14][depth],
        sway: [3, 6, 10][depth] + Math.random() * 3,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.45 + Math.random() * 0.7,
        sprite: depth,
        opacity: [0.35, 0.52, 0.68][depth] * (0.72 + Math.random() * 0.28),
      };
    });
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionPreference.matches;
    let last = 0;
    let frame = 0;

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = entry.contentRect.width;
      const nextHeight = entry.contentRect.height;
      const nextRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (nextWidth === width && nextHeight === height && nextRatio === pixelRatio) return;

      const scaleX = width ? nextWidth / width : 1;
      const scaleY = height ? nextHeight / height : 1;
      flakes.forEach((flake) => {
        flake.x *= scaleX;
        flake.y *= scaleY;
      });
      width = nextWidth;
      height = nextHeight;
      pixelRatio = nextRatio;
      const backingWidth = Math.round(width * pixelRatio);
      const backingHeight = Math.round(height * pixelRatio);
      if (canvas.width !== backingWidth) canvas.width = backingWidth;
      if (canvas.height !== backingHeight) canvas.height = backingHeight;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    });

    const draw = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      const motionScale = reducedMotion ? 0.28 : 1;
      context.clearRect(0, 0, width, height);

      flakes.forEach((flake) => {
        flake.y += flake.speed * dt * motionScale;
        flake.x += flake.drift * dt * motionScale;
        flake.phase += flake.phaseSpeed * dt * motionScale;
        if (flake.y > height + 28) flake.y = -28;
        if (flake.x < -28) flake.x += width + 56;
        if (flake.x > width + 28) flake.x -= width + 56;
        const x = flake.x + Math.sin(flake.phase) * flake.sway;
        const sprite = sprites[flake.sprite];
        context.globalAlpha = flake.opacity;
        context.drawImage(sprite, x - sprite.width / 2, flake.y - sprite.height / 2);
      });
      context.globalAlpha = 1;

      const { litLevel: currentLitLevel, finaleReady: currentFinaleReady } = sceneState.current;
      if (currentLitLevel > 0) {
        const glow = context.createRadialGradient(width * 0.5, height * 0.42, 4, width * 0.5, height * 0.42, width * 0.44);
        glow.addColorStop(0, currentFinaleReady ? "rgba(169,156,255,.13)" : "rgba(255,207,122,.045)");
        glow.addColorStop(0.55, currentFinaleReady ? "rgba(124,212,255,.055)" : "rgba(255,157,66,.018)");
        glow.addColorStop(1, "rgba(169,156,255,0)");
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);
      }

      frame = requestAnimationFrame(draw);
    };

    resizeObserver.observe(canvas);
    const handleMotionChange = (event: MediaQueryListEvent) => { reducedMotion = event.matches; };
    motionPreference.addEventListener("change", handleMotionChange);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      motionPreference.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="village-sky-canvas" data-lit-level={litLevel} data-finale-ready={finaleReady} />;
}
