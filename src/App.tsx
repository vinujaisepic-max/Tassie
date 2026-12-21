import { useEffect, useMemo, useRef, useState } from "react";
import Navbar from "./components/Navbar";
import DayScroller, { type ScrollerHandle, type View } from "./components/DayScroller";
import CosmicDescent from "./scenes/CosmicDescent";
import TripMap from "./scenes/TripMap";
import { useStepper } from "./hooks/useStepper";
import { useTheme } from "./hooks/useTheme";
import { useMediaQuery, useReducedMotion } from "./hooks/useMediaQuery";
import { DAYS, tripToday } from "./data/trip";

const LOCK_MS = 1300;
const FREE_FROM = 3; // after the "Tasmania" title appears, scrolling is free

export default function App() {
  const reduced = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { theme, toggle } = useTheme();
  const scrollerRef = useRef<ScrollerHandle>(null);

  // On a trip date we skip the intro and open straight on that day (?day=YYYY-MM-DD to preview, ?intro to force it).
  const today = useMemo(() => tripToday(), []);
  const todayIdx = DAYS.findIndex((d) => d.date === today);
  const forceIntro = useMemo(() => new URLSearchParams(window.location.search).has("intro"), []);
  const seen = useMemo(() => {
    try { return sessionStorage.getItem("tassie-intro-seen") === "1"; } catch { return false; }
  }, []);
  const toItinerary = useMemo(() => window.location.hash === "#itinerary", []);
  const introOn = !reduced && (todayIdx < 0 || forceIntro) && (forceIntro || (!seen && !toItinerary));
  const startDay = !introOn ? (todayIdx >= 0 ? todayIdx : toItinerary ? 0 : null) : null;

  const { step, goTo } = useStepper({
    count: 4,
    lockMs: LOCK_MS,
    min: introOn ? 0 : FREE_FROM,
    initial: introOn ? 0 : FREE_FROM,
    freeFrom: FREE_FROM,
    getScroller: () => scrollerRef.current?.el ?? null,
  });

  const [view, setView] = useState<View>(
    introOn ? { kind: "top" } : startDay !== null ? { kind: "day", index: startDay } : { kind: "iso" },
  );

  useEffect(() => {
    document.body.classList.toggle("stepped", step < FREE_FROM);
    if (step >= FREE_FROM) { try { sessionStorage.setItem("tassie-intro-seen", "1"); } catch { /* ignore */ } }
  }, [step]);

  const toDay = () => {
    goTo(FREE_FROM);
    requestAnimationFrame(() => scrollerRef.current?.scrollToDay(todayIdx >= 0 ? todayIdx : 0, true));
  };
  const skip = toDay;
  const links = [
    { label: "Itinerary", href: "/#itinerary", onClick: toDay },
    { label: "Expenses", href: "/tracker" },
  ];

  return (
    <>
      <TripMap view={step < FREE_FROM ? { kind: "top" } : view} isMobile={isMobile} reducedMotion={reduced} theme={theme} />
      <CosmicDescent step={step} view={step < FREE_FROM ? { kind: "top" } : view} introOn={introOn} reducedMotion={reduced} onSkip={skip} />
      <DayScroller
        ref={scrollerRef}
        visible={step >= FREE_FROM}
        introOn={introOn}
        todayDate={today}
        startDay={startDay}
        onView={setView}
      />
      <Navbar visible={step >= FREE_FROM} theme={theme} links={links} onToggleTheme={toggle} />
    </>
  );
}
