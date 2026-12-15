import { useEffect, useRef } from "react";

interface DeepSpaceBackgroundProps {
  theme: "dark" | "light";
}

interface Star {
  x: number;
  y: number;
  z: number;
}

export default function DeepSpaceBackground({ theme }: DeepSpaceBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const stars: Star[] = [];
    const starCount = Math.min(110, Math.max(35, Math.round((width * height) / 9000)));
    const speed = prefersReducedMotion ? 0 : 0.85;

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width - width / 2,
        y: Math.random() * height - height / 2,
        z: Math.random() * width || 1,
      });
    }

    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      if (prefersReducedMotion) return;
      mouseX = (e.clientX - width / 2) * 0.45;
      mouseY = (e.clientY - height / 2) * 0.45;
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const isLight = themeRef.current === "light";

      for (const star of stars) {
        star.z -= speed;

        if (star.z <= 1) {
          star.z = width;
          star.x = Math.random() * width - width / 2;
          star.y = Math.random() * height - height / 2;
        }

        const sx = (star.x - mouseX) * (width / star.z) + width / 2;
        const sy = (star.y - mouseY) * (width / star.z) + height / 2;

        const depth = Math.max(0, Math.min(1, 1 - star.z / width));
        const previousZ = star.z + (speed || 1.2);
        const previousX = (star.x - mouseX) * (width / previousZ) + width / 2;
        const previousY = (star.y - mouseY) * (width / previousZ) + height / 2;

        if (isLight) {
          const opacity = 0.24 + depth * 0.56;
          ctx.strokeStyle = `hsla(205, 88%, 40%, ${opacity * 0.55})`;
          ctx.lineWidth = Math.max(0.65, depth * 1.9);
          ctx.beginPath();
          ctx.moveTo(previousX, previousY);
          ctx.lineTo(sx, sy);
          ctx.stroke();

          ctx.fillStyle = `hsla(214, 86%, 46%, ${opacity})`;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.85, depth * 2.4), 0, Math.PI * 2);
          ctx.fill();
        } else {
          const opacity = 0.18 + depth * 0.65;
          ctx.strokeStyle = `hsla(199, 100%, 78%, ${opacity * 0.55})`;
          ctx.lineWidth = Math.max(0.4, depth * 1.5);
          ctx.beginPath();
          ctx.moveTo(previousX, previousY);
          ctx.lineTo(sx, sy);
          ctx.stroke();

          ctx.fillStyle = `hsla(199, 100%, 84%, ${opacity})`;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.5, depth * 1.9), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    let animationFrame = 0;
    const animate = () => {
      drawFrame();
      if (!prefersReducedMotion) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animate();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      if (prefersReducedMotion) {
        drawFrame();
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="live-bg-canvas"
      aria-hidden="true"
    />
  );
}
