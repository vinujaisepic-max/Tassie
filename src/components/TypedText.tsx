import { useEffect, useState } from "react";

interface Props {
  text: string;
  reduced: boolean;
  delayMs?: number;
  speedMs?: number;
}

export default function TypedText({ text, reduced, delayMs = 600, speedMs = 110 }: Props) {
  const [n, setN] = useState(reduced ? text.length : 0);

  useEffect(() => {
    if (reduced) {
      setN(text.length);
      return;
    }
    setN(0);
    let i = 0;
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) window.clearInterval(interval);
      }, speedMs);
    }, delayMs);
    return () => {
      window.clearTimeout(start);
      if (interval) window.clearInterval(interval);
    };
  }, [text, reduced, delayMs, speedMs]);

  return (
    <span aria-hidden="true">
      {text.slice(0, n)}
      <span className="caret" />
    </span>
  );
}
