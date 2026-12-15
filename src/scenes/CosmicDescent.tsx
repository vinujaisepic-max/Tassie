// Act I wrapper: the 3D space canvas (lazy-loaded) plus title, scroll cue and Skip button.
import { lazy, Suspense, useEffect, useState } from "react";
import SkipAnimationButton from "../components/SkipAnimationButton";
import TypedText from "../components/TypedText";

const SpaceCanvas = lazy(() => import("./space/SpaceCanvas"));

interface Props {
  step: number; // 0..3 = space stages, 4 = island isolation, 5+ = map
  reducedMotion: boolean;
  onSkip: () => void;
}

export default function CosmicDescent({ step, reducedMotion, onSkip }: Props) {
  const inAct1 = step <= 4;
  const [mounted, setMounted] = useState(!reducedMotion && inAct1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    if (inAct1) {
      setMounted(true);
      return;
    }
    const t = window.setTimeout(() => {
      setMounted(false);
      setReady(false);
    }, 1400);
    return () => window.clearTimeout(t);
  }, [inAct1, reducedMotion]);

  return (
    <>
      <div className={`space ${step >= 4 ? "is-faded" : ""} ${ready ? "is-ready" : ""}`} aria-hidden="true">
        {mounted && (
          <Suspense fallback={null}>
            <SpaceCanvas stage={Math.min(step, 3)} reducedMotion={reducedMotion} onReady={() => setReady(true)} />
          </Suspense>
        )}
      </div>
      <section className={`intro ${step >= 3 && step <= 4 ? "show-title" : ""}`} aria-label="Introduction">
        <h1 className="intro__title">
          <span className="sr-only">Tasmania</span>
          {step >= 3 && !reducedMotion && <TypedText text="Tasmania" reduced={false} delayMs={500} />}
          {step >= 3 && reducedMotion && <span aria-hidden="true">Tasmania</span>}
        </h1>
        {step === 0 && <p className="intro__cue">Scroll or swipe to begin</p>}
      </section>
      {inAct1 && !reducedMotion && <SkipAnimationButton onSkip={onSkip} />}
    </>
  );
}
