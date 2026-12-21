// Act I wrapper: the 3D space canvas (lazy-loaded) plus title, scroll cue and Skip button.
import { lazy, Suspense, useEffect, useState } from "react";
import SkipAnimationButton from "../components/SkipAnimationButton";
import TypedText from "../components/TypedText";
import type { View } from "../components/DayScroller";

const SpaceCanvas = lazy(() => import("./space/SpaceCanvas"));

interface Props {
  step: number; // 0..3 space stages (3 = Tasmania + free scroll unlocked)
  view: View;
  introOn: boolean;
  reducedMotion: boolean;
  onSkip: () => void;
}

export default function CosmicDescent({ step, view, introOn, reducedMotion, onSkip }: Props) {
  const spaceVisible = introOn && view.kind === "top";
  const [mounted, setMounted] = useState(spaceVisible);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!introOn) return;
    if (spaceVisible) { setMounted(true); return; }
    const t = window.setTimeout(() => { setMounted(false); setReady(false); }, 1400);
    return () => window.clearTimeout(t);
  }, [spaceVisible, introOn]);

  const titleShown = step >= 3 && (view.kind === "top" || view.kind === "iso");
  return (
    <>
      <div className={`space ${spaceVisible ? "" : "is-faded"} ${ready ? "is-ready" : ""}`} aria-hidden="true">
        {mounted && (
          <Suspense fallback={null}>
            <SpaceCanvas stage={Math.min(step, 3)} reducedMotion={reducedMotion} onReady={() => setReady(true)} />
          </Suspense>
        )}
      </div>
      <section className={`intro ${titleShown ? "show-title" : ""}`} aria-label="Introduction">
        <h1 className="intro__title">
          <span className="sr-only">Tasmania</span>
          {step >= 3 && <TypedText text="Tasmania" reduced={!introOn} delayMs={500} />}
        </h1>
        {step === 0 && introOn && <p className="intro__cue">Scroll or swipe to begin</p>}
        {step >= 3 && view.kind === "top" && <p className="intro__cue">Scroll to explore</p>}
      </section>
      {introOn && view.kind === "top" && <SkipAnimationButton onSkip={onSkip} />}
    </>
  );
}
