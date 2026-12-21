import { useCallback, useEffect, useRef, useState } from "react";

interface Options {
  count: number;
  lockMs: number;
  min?: number;
  initial?: number;
  /** From this step on, scrolling is free (native). Only "scroll up at the very top" steps back. */
  freeFrom: number;
  getScroller: () => HTMLElement | null;
}

// Stepped phase: one wheel flick / swipe / key press = exactly one step. Then free scroll takes over.
export function useStepper({ count, lockMs, min = 0, initial = min, freeFrom, getScroller }: Options) {
  const [step, setStep] = useState(initial);
  const stepRef = useRef(initial);
  const lockedUntil = useRef(0);
  const getScrollerRef = useRef(getScroller);
  getScrollerRef.current = getScroller;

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
    const free = () => stepRef.current >= freeFrom;
    const atTop = () => (getScrollerRef.current()?.scrollTop ?? 0) <= 1;
    const move = (dir: 1 | -1) => {
      if (performance.now() >= lockedUntil.current) goTo(stepRef.current + dir);
    };

    let lastWheel = 0;
    let consumed = false;
    let gestureAtTop = false;
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      const newGesture = now - lastWheel > 120;
      if (newGesture) { consumed = false; gestureAtTop = atTop(); }
      lastWheel = now;
      if (free()) {
        // Free scroll: let the browser scroll. Only an upward flick that STARTED at the top steps back.
        if (!(e.deltaY < 0 && gestureAtTop && stepRef.current > min)) return;
      }
      e.preventDefault();
      if (consumed || Math.abs(e.deltaY) < 4) return;
      consumed = true;
      move(e.deltaY > 0 ? 1 : -1);
    };

    let startY = 0;
    let startAtTop = false;
    const onTouchStart = (e: TouchEvent) => { startY = e.touches[0].clientY; startAtTop = atTop(); };
    const onTouchMove = (e: TouchEvent) => { if (!free()) e.preventDefault(); };
    const onTouchEnd = (e: TouchEvent) => {
      const dy = startY - e.changedTouches[0].clientY;
      if (Math.abs(dy) <= 40) return;
      if (free()) { if (dy < 0 && startAtTop) move(-1); }
      else move(dy > 0 ? 1 : -1);
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const onControl = !!t && /^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(t.tagName);
      const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !onControl);
      const up = e.key === "ArrowUp" || e.key === "PageUp";
      if (free()) {
        if (up && atTop() && stepRef.current > min) { e.preventDefault(); move(-1); }
        return; // everything else scrolls natively
      }
      if (down) { e.preventDefault(); move(1); }
      else if (up) { e.preventDefault(); move(-1); }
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
  }, [goTo, freeFrom, min]);

  return { step, goTo };
}
