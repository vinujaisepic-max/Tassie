import Navbar from "./components/Navbar";
import CosmicDescent from "./scenes/CosmicDescent";
import DroneRouteTour, { TOTAL_STEPS } from "./scenes/DroneRouteTour";
import { useStepper } from "./hooks/useStepper";
import { useTheme } from "./hooks/useTheme";
import { useMediaQuery, useReducedMotion } from "./hooks/useMediaQuery";

const LOCK_MS = 1300; // slightly longer than the longest flight, so one gesture = one step

export default function App() {
  const reduced = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { theme, toggle } = useTheme();

  // Reduced motion: skip the space sequence, start on the Devonport map with the navbar showing.
  const { step, goTo } = useStepper({
    count: TOTAL_STEPS,
    lockMs: LOCK_MS,
    min: reduced ? 4 : 0,
    initial: reduced ? 5 : 0,
  });

  return (
    <>
      <DroneRouteTour step={step} isMobile={isMobile} reducedMotion={reduced} theme={theme} />
      <CosmicDescent step={step} reducedMotion={reduced} onSkip={() => goTo(5)} />
      <Navbar visible={step >= 3} theme={theme} onToggleTheme={toggle} />
    </>
  );
}
