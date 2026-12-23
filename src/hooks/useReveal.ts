import { useEffect, useRef } from "react";

export function useReveal<T extends HTMLElement>(
  stagger = 0,
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (stagger > 0) {
      const children = el.children;
      for (let i = 0; i < children.length; i++) {
        (children[i] as HTMLElement).style.setProperty(
          "--i",
          String(i),
        );
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("revealed");
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [stagger]);

  return ref;
}
