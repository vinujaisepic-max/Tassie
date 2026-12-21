// Free-scroll itinerary: one section per day. The map behind follows whichever day is in view.
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import RouteOverview from "./RouteOverview";
import BelowMap from "./BelowMap";
import SiteFooter from "./SiteFooter";
import { DAYS, dateLabel, dayIndexFor, tripPhase, mapsDirections, mapsSearch, type Activity, type Day, type Place, type Tier } from "../data/trip";

export type View = { kind: "top" } | { kind: "iso" } | { kind: "day"; index: number } | { kind: "overview" };
export interface ScrollerHandle {
  el: HTMLDivElement | null;
  scrollToDay: (i: number, smooth?: boolean) => void;
}

const TIER_LABEL: Record<Tier, string> = {
  plan: "On the plan", must: "Must see", great: "Great option", optional: "Optional", skip: "Not recommended",
};
const TIER_ORDER: Tier[] = ["plan", "must", "great", "optional", "skip"];

function MapLink({ query, label }: { query: string; label: string }) {
  return (
    <a className="maplink" href={mapsSearch(query)} target="_blank" rel="noopener noreferrer" aria-label={`Open ${label} in Google Maps`}>
      Google Maps<span aria-hidden="true"> ↗</span>
    </a>
  );
}

function Stop({ label, place }: { label: string; place: Place }) {
  return (
    <div className="stop">
      <p className="stop__label">{label}{place.time ? ` · ${place.time}` : ""}</p>
      <p className="stop__name">{place.name}</p>
      {place.address && <p className="stop__addr">{place.address}</p>}
      {place.query && <MapLink query={place.query} label={place.name} />}
    </div>
  );
}

function ActivityItem({ a }: { a: Activity }) {
  return (
    <li className="act">
      <span className={`tier tier--${a.tier}`}>{TIER_LABEL[a.tier]}</span>
      <p className="act__name">{a.name}</p>
      <p className="act__detail">{a.detail}</p>
      <MapLink query={a.query} label={a.name} />
    </li>
  );
}

function DayCard({ day, index, isToday }: { day: Day; index: number; isToday: boolean }) {
  const sorted = [...day.activities].sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier));
  const canDirect = !day.seaCrossing && day.start.query && day.end.query;
  return (
    <section className={`day ${index % 2 === 0 ? "card-left" : "card-right"}`} data-day={index} aria-labelledby={`day-${day.n}-t`}>
      <article className="card">
        <div className="card__body">
        <p className="card__kicker">
          Day {day.n} · {dateLabel(day.date, true)}
          {isToday && <span className="badge">Today</span>}
        </p>
        <h2 id={`day-${day.n}-t`} className="card__title">{day.title}</h2>
        <p className="card__summary">{day.summary}</p>

        <div className="route">
          <Stop label="Start" place={day.start} />
          <Stop label="End" place={day.end} />
        </div>
        <p className="route__meta">
          {day.distance && <span className="chip">{day.distance}</span>}
          {canDirect && (
            <a className="maplink" href={mapsDirections(day.start.query!, day.end.query!)} target="_blank" rel="noopener noreferrer">
              Directions in Google Maps<span aria-hidden="true"> ↗</span>
            </a>
          )}
        </p>

        {day.stay && (
          <div className="stay">
            <p className="stop__label">Stay tonight</p>
            <p className="stop__name">{day.stay.name}</p>
            <p className="stop__addr">{day.stay.address}</p>
            <p className="stay__detail">{day.stay.detail}</p>
            <MapLink query={day.stay.query} label={day.stay.name} />
          </div>
        )}
        {day.overnight && <p className="stay__detail overnight">{day.overnight}</p>}

        {sorted.length > 0 && (
          <details className="acts">
            <summary>Activities ({sorted.length})</summary>
            <ul>{sorted.map((a) => <ActivityItem key={a.name} a={a} />)}</ul>
          </details>
        )}
        </div>
      </article>
    </section>
  );
}

interface Props {
  visible: boolean;
  introOn: boolean;
  todayDate: string;
  startDay: number | null;
  onView: (v: View) => void;
}

const DayScroller = forwardRef<ScrollerHandle, Props>(function DayScroller({ visible, introOn, todayDate, startDay, onView }, ref) {
  const elRef = useRef<HTMLDivElement>(null);
  const isoRef = useRef<HTMLDivElement>(null);
  const lastKey = useRef("");
  const touchY = useRef(0);
  const [full, setFull] = useState(false);

  const sections = () => [isoRef.current, ...Array.from(elRef.current?.querySelectorAll<HTMLElement>(".day, .overview, .below, .site-footer") ?? [])];

  const compute = () => {
    const el = elRef.current;
    if (!el) return;
    let v: View;
    if (introOn && el.scrollTop < el.clientHeight * 0.12) v = { kind: "top" };
    else {
      const mid = el.scrollTop + el.clientHeight * 0.5;
      const list = sections();
      let idx = 0;
      list.forEach((s, i) => { if (s && s.offsetTop <= mid) idx = i; });
      v = idx === 0 ? { kind: "iso" } : idx > DAYS.length ? { kind: "overview" } : { kind: "day", index: idx - 1 };
    }
    const key = v.kind === "day" ? `d${v.index}` : v.kind;
    setFull(v.kind === "overview");
    if (key !== lastKey.current) { lastKey.current = key; onView(v); }
  };

  const scrollToDay = (i: number, smooth = true) => {
    const s = sections()[i + 1];
    if (!s || !elRef.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    elRef.current.scrollTo({ top: s.offsetTop, behavior: smooth && !reduce ? "smooth" : "auto" });
  };

  const scrollToSel = (sel: string) => {
    const t = elRef.current?.querySelector<HTMLElement>(sel);
    if (!t || !elRef.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    elRef.current.scrollTo({ top: t.offsetTop, behavior: reduce ? "auto" : "smooth" });
  };
  const itineraryIdx = tripPhase(todayDate) === "during" ? Math.max(0, dayIndexFor(todayDate)) : 0;

  useImperativeHandle(ref, () => ({
    get el() { return elRef.current; },
    scrollToDay,
  }));

  useLayoutEffect(() => {
    if (startDay !== null && elRef.current) {
      const s = sections()[startDay + 1];
      if (s) elRef.current.scrollTop = s.offsetTop;
      lastKey.current = `d${startDay}`;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (visible) elRef.current?.focus({ preventScroll: true });
  }, [visible]);

  // Phones: the map sits above the scroller; let a swipe on the map scroll the itinerary too.
  const onMapTouchStart = (e: React.TouchEvent) => { touchY.current = e.touches[0].clientY; };
  const onMapTouchMove = (e: React.TouchEvent) => {
    const y = e.touches[0].clientY;
    if (elRef.current) elRef.current.scrollTop += touchY.current - y;
    touchY.current = y;
  };

  return (
    <>
      <div className={`map-zone ${visible && !full ? "on" : ""}`} onTouchStart={onMapTouchStart} onTouchMove={onMapTouchMove} aria-hidden="true" />
      <div ref={elRef} className={`scroller ${visible ? "on" : ""} ${full ? "full" : ""}`} tabIndex={visible ? 0 : -1} role="region" aria-label="Itinerary" onScroll={compute}>
        <div ref={isoRef} className="iso" aria-hidden="true" />
        {DAYS.map((d, i) => <DayCard key={d.n} day={d} index={i} isToday={d.date === todayDate} />)}
        <section className="overview" id="whole-trip" aria-label="Whole trip map"><RouteOverview /></section>
        <BelowMap today={todayDate} onJump={(i) => scrollToDay(i, true)} />
        <SiteFooter onItinerary={() => scrollToDay(itineraryIdx, true)} onMap={() => scrollToSel(".overview")} onFacts={() => scrollToSel(".facts")} onTop={() => elRef.current?.scrollTo({ top: 0, behavior: "smooth" })} />
      </div>
    </>
  );
});

export default DayScroller;
