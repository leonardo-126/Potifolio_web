import { useEffect, useState } from "react";

export function useTypewriter(
  text: string,
  speed = 60,
  startDelay = 400,
) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!text) return;

    setDisplayed("");
    setDone(false);

    const timeout = setTimeout(() => {
      let i = 0;

      const interval = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));

        if (i >= text.length) {
          clearInterval(interval);
          setDone(true);
        }
      }, speed);

      return () => clearInterval(interval);
    }, startDelay);

    return () => clearTimeout(timeout);
  }, [text, speed, startDelay]);

  return { displayed, done };
}
