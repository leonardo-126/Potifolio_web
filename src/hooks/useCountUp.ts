import { useEffect, useRef, useState } from "react";

export function useCountUp<T extends HTMLElement = HTMLElement>(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || target <= 0) return;

    let raf: number;
    let started = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        observer.disconnect();

        const start = performance.now();

        function step(now: number) {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          setValue(Math.round(eased * target));

          if (t < 1) raf = requestAnimationFrame(step);
        }

        raf = requestAnimationFrame(step);
      },
      { threshold: 0.3 },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, duration]);

  return { value, ref };
}
