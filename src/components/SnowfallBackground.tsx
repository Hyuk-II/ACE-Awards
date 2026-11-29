"use client";

import { useEffect, useRef } from "react";

// 화면 뒤에 눈이 내리는 캔버스. 클릭을 가로채지 않고, 동작 줄이기 설정이면 멈춘 눈만 그린다.

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  sway: number;
  phase: number;
  alpha: number;
};

const AREA_PER_FLAKE = 9000; // 화면 넓이 9000px²당 눈송이 1개
const MAX_FLAKES = 140;

function makeFlake(width: number, height: number, anywhere: boolean): Flake {
  const r = 0.8 + Math.random() * 2.2; // 큰 눈송이일수록 가깝게 보이도록 빠르고 진하게
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -r * 2,
    r,
    speed: 0.25 + r * 0.28,
    sway: 0.3 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.25 + (r / 3) * 0.55,
  };
}

export function SnowfallBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE));
      flakes = Array.from({ length: count }, () => makeFlake(width, height, true));
      if (reduceMotion) draw(0);
    }

    function draw(t: number) {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        const x = f.x + Math.sin(t / 1600 + f.phase) * f.sway * 6;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(246, 247, 243, ${f.alpha})`;
        ctx.fill();
      }
    }

    function tick(t: number) {
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speed;
        if (f.y - f.r > height) flakes[i] = makeFlake(width, height, false);
      }
      draw(t);
      frame = requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    if (!reduceMotion) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
