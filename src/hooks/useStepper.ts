import { useCallback, useEffect, useRef, useState } from "react";

interface Options {
  count: number;
  lockMs: number;
  min?: number;
  initial?: number;
}

// One wheel flick / swipe / key press = exactly one step. No free scrolling.
export function useStepper({ count, lockMs, min = 0, initial = min }: Options) {
  const [step, setStep] = useState(initial);
  const stepRef = useRef(initial);
  const lockedUntil = useRef(0);

  const goTo = useCallback(
    (n: number) => {
      const clamped = Math.min(count - 1, Math.max(min, n));
      if (clamped === stepRef.current) return;
      stepRef.current = clamped;
      lockedUntil.current = performance.now() + lockMs;
      setStep(clamped);
    },
    [count, min, lockMs],
  );

  useEffect(() => {
    const isLocked = () => performance.now() < lockedUntil.current;
    const move = (dir: 1 | -1) => {
      if (!isLocked()) goTo(stepRef.current + dir);
    };

    // Wheel: a continuous stream (mouse spin or trackpad inertia) counts as ONE gesture.
    let lastWheel = 0;
    let consumed = false;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 120) consumed = false;
      lastWheel = now;
      if (consumed || Math.abs(e.deltaY) < 4) return;
      consumed = true;
      move(e.deltaY > 0 ? 1 : -1);
    };

    let startY = 0;
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => e.preventDefault();
    const onTouchEnd = (e: TouchEvent) => {
      const dy = startY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 40) move(dy > 0 ? 1 : -1);
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const onControl = !!t && /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
      if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !onControl)) {
        e.preventDefault();
        move(1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        move(-1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [goTo]);

  return { step, goTo };
}
