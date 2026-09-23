"use client";

import React, { useEffect, useRef } from "react";

interface RainCanvasProps {
  intensity: "off" | "light" | "medium" | "heavy";
}

export function RainCanvas({ intensity }: RainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (intensity === "off") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    // Particle count based on intensity
    const counts = {
      light: 60,
      medium: 140,
      heavy: 280,
    };
    const count = counts[intensity] || 100;

    interface Drop {
      x: number;
      y: number;
      length: number;
      speed: number;
      opacity: number;
      splashY: number;
      splashing: boolean;
      splashRadius: number;
    }

    const drops: Drop[] = [];
    for (let i = 0; i < count; i++) {
      drops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        length: Math.random() * 20 + 10,
        speed: Math.random() * 12 + 10,
        opacity: Math.random() * 0.35 + 0.15,
        splashY: canvas.height - Math.random() * 80,
        splashing: false,
        splashRadius: 0,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "rgba(220, 235, 255, 0.4)";
      ctx.lineWidth = 1.2;
      ctx.lineCap = "round";

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];

        if (d.splashing) {
          // Draw subtle splash ripple
          ctx.beginPath();
          ctx.arc(d.x, d.splashY, d.splashRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(220, 235, 255, ${Math.max(0, 0.3 - d.splashRadius / 20)})`;
          ctx.stroke();

          d.splashRadius += 0.8;
          if (d.splashRadius > 12) {
            d.splashing = false;
            d.splashRadius = 0;
            d.y = -20;
            d.x = Math.random() * canvas.width;
          }
        } else {
          // Draw falling raindrop with wind slant
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - 3, d.y + d.length);
          ctx.strokeStyle = `rgba(220, 235, 255, ${d.opacity})`;
          ctx.stroke();

          d.y += d.speed;
          d.x -= 1.2; // wind slant

          if (d.y >= d.splashY) {
            d.splashing = true;
          }

          if (d.x < 0) {
            d.x = canvas.width;
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [intensity]);

  if (intensity === "off") return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-20 w-full h-full"
    />
  );
}
