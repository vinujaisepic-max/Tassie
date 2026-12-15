import type { Stop } from "../data/route";

interface Props {
  stop: Stop;
  index: number;
  total: number;
  side: "left" | "right";
}

// Short blurb only. Keep this minimal on the landing page.
export default function StopPanel({ stop, index, total, side }: Props) {
  return (
    <section className={`panel panel--${side}`} aria-live="polite" aria-label={`Stop ${index + 1} of ${total}`}>
      <div className="panel__inner" key={stop.id}>
        <p className="panel__kicker">{stop.dateLabel}</p>
        <h2 className="panel__title">{stop.title}</h2>
        <p className="panel__blurb">{stop.blurb}</p>
      </div>
    </section>
  );
}
