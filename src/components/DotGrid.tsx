import { useEffect, useRef } from "react";

export function DotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf: number;
    let mouse = { x: -1000, y: -1000 };

    function readDotColor() {
      return getComputedStyle(document.documentElement)
        .getPropertyValue("--dot-color")
        .trim() || "170, 59, 255";
    }

    let dotColor = readDotColor();

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas!.width = canvas!.offsetWidth * dpr;
      canvas!.height = canvas!.offsetHeight * dpr;
      ctx!.scale(dpr, dpr);
    }

    function onMouseMove(e: MouseEvent) {
      mouse = { x: e.clientX, y: e.clientY };
    }

    function onMouseLeave() {
      mouse = { x: -1000, y: -1000 };
    }

    function onStorage() {
      dotColor = readDotColor();
    }

    const GAP = 32;
    const BASE_R = 1;
    const MAX_R = 2.5;
    const RANGE = 120;

    function draw() {
      const w = canvas!.offsetWidth;
      const h = canvas!.offsetHeight;
      ctx!.clearRect(0, 0, w, h);

      const cols = Math.ceil(w / GAP);
      const rows = Math.ceil(h / GAP);

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * GAP + GAP / 2;
          const y = row * GAP + GAP / 2;

          const dx = mouse.x - x;
          const dy = mouse.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const t = Math.max(0, 1 - dist / RANGE);

          const r = BASE_R + (MAX_R - BASE_R) * t;
          const alpha = 0.08 + 0.25 * t;

          ctx!.beginPath();
          ctx!.arc(x, y, r, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${dotColor}, ${alpha})`;
          ctx!.fill();
        }
      }

      raf = requestAnimationFrame(draw);
    }

    resize();
    draw();

    window.addEventListener("resize", resize);
    window.addEventListener("storage", onStorage);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="dot-grid" aria-hidden="true" />;
}
