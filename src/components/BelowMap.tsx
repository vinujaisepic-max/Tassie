// Stage 2: sections under the whole-trip map. Trip Facts (countdown / day counter / totals) and Trip Life
// (today's plan).
import { useEffect, useRef, useState } from "react";
import {
  DAYS, FERRY_DEPARTURE_MS, LAND_NIGHTS, STAY_COUNT, TOTAL_KM, TRAVELLERS, TRIP_NIGHTS,
  dateLabel, dayIndexFor, tripPhase,
} from "../data/trip";

function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.1 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

/* ---------------- Trip Facts ---------------- */
function Countdown() {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    setNow(Date.now());
    const t = window.setInterval(() => { if (!document.hidden) setNow(Date.now()); }, 1000);
    return () => window.clearInterval(t);
  }, [on]);
  const left = Math.max(0, FERRY_DEPARTURE_MS - now);
  const d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, m = Math.floor(left / 6e4) % 60, s = Math.floor(left / 1e3) % 60;
  const units: [string, number][] = [["days", d], ["hours", h], ["minutes", m], ["seconds", s]];
  return (
    <div ref={ref} className="count" role="timer" aria-live="off">
      <p className="sr-only">{`${d} days and ${h} hours until the ferry sails.`}</p>
      {units.map(([label, v]) => (
        <div key={label} className="count__unit" aria-hidden="true">
          <span className="count__num">{String(v).padStart(2, "0")}</span>
          <span className="count__label">{label}</span>
        </div>
      ))}
    </div>
  );
}

function TripFacts({ today }: { today: string }) {
  const phase = tripPhase(today);
  const idx = dayIndexFor(today);
  const day = idx >= 0 ? DAYS[idx] : null;
  return (
    <section className="below facts" id="trip-facts" aria-labelledby="facts-t">
      <p className="card__kicker">Trip facts</p>
      <h2 id="facts-t" className="card__title">
        {phase === "before" ? "The ferry sails in" : phase === "during" ? `Day ${day!.n} of ${DAYS.length}` : "Welcome home"}
      </h2>

      {phase === "before" && (
        <>
          <Countdown />
          <p className="below__note">Spirit of Tasmania · Geelong · {dateLabel(DAYS[0].date, true)}, 6:45 PM</p>
        </>
      )}
      {phase === "during" && day && (
        <div className="today-strip">
          <p className="below__note"><strong>{day.title}</strong> · {dateLabel(day.date, true)}</p>
          <ol className="dots" aria-label={`Trip progress: day ${day.n} of ${DAYS.length}`}>
            {DAYS.map((d, i) => (
              <li key={d.n} className={i < idx ? "is-done" : i === idx ? "is-now" : ""} title={`Day ${d.n}`}><span className="sr-only">Day {d.n}</span></li>
            ))}
          </ol>
        </div>
      )}
      {phase === "after" && <p className="below__note">{DAYS.length} days, {TRAVELLERS.total} travellers, about {TOTAL_KM.toLocaleString("en-AU")} km. Thanks for coming along.</p>}

      <dl className="totals">
        <div><dt>Days</dt><dd>{DAYS.length}</dd></div>
        <div><dt>Nights</dt><dd>{TRIP_NIGHTS}</dd><span>{LAND_NIGHTS} on land, 2 on the ferry</span></div>
        <div><dt>Travellers</dt><dd>{TRAVELLERS.total}</dd><span>{TRAVELLERS.adults} adults, {TRAVELLERS.kids} kids</span></div>
        <div><dt>Stays</dt><dd>{STAY_COUNT}</dd><span>across Tasmania</span></div>
        <div><dt>Driving</dt><dd>~{TOTAL_KM.toLocaleString("en-AU")} km</dd><span>on Tasmanian roads</span></div>
      </dl>
    </section>
  );
}

/* ---------------- Trip Life ---------------- */
function TodayCard({ today, onJump }: { today: string; onJump: (i: number) => void }) {
  const phase = tripPhase(today);
  const idx = phase === "before" ? 0 : phase === "after" ? DAYS.length - 1 : dayIndexFor(today);
  const day = DAYS[idx];
  const next = phase === "during" ? DAYS[idx + 1] : undefined;
  const heading = phase === "before" ? "First up" : phase === "after" ? "That’s a wrap" : "Today’s plan";
  const plan = day.activities.filter((a) => a.tier === "plan").slice(0, 3);
  return (
    <article className="life__card">
      <p className="life__label">{heading}</p>
      <h3 className="life__title">Day {day.n}: {day.title}</h3>
      <p className="life__sub">{dateLabel(day.date, true)}</p>
      <p>{day.summary}</p>
      {plan.length > 0 && (
        <ul className="life__list">{plan.map((a) => <li key={a.name}>{a.name}</li>)}</ul>
      )}
      {next && <p className="life__next">Tomorrow: Day {next.n}, {next.title}</p>}
      <p className="life__actions">
        <button type="button" className="btn" onClick={() => onJump(idx)}>Open full day</button>
      </p>
    </article>
  );
}

function TripLife({ today, onJump }: { today: string; onJump: (i: number) => void }) {
  return (
    <section className="below life" aria-labelledby="life-t">
      <p className="card__kicker">Trip life</p>
      <h2 id="life-t" className="card__title">Right now</h2>
      <div className="life__grid">
        <TodayCard today={today} onJump={onJump} />
      </div>
    </section>
  );
}

export default function BelowMap({ today, onJump }: { today: string; onJump: (i: number) => void }) {
  return (
    <>
      <TripFacts today={today} />
      <TripLife today={today} onJump={onJump} />
    </>
  );
}
