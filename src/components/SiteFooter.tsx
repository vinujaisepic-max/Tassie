import { DAYS, KEY_CONTACTS, TRAVELLERS, dateLabel } from "../data/trip";

interface Props {
  onItinerary: () => void;
  onMap: () => void;
  onFacts: () => void;
  onTop: () => void;
}

const tel = (p: string) => `tel:${p.replace(/\s/g, "")}`;

export default function SiteFooter({ onItinerary, onMap, onFacts, onTop }: Props) {
  const go = (fn: () => void) => (e: React.MouseEvent) => { e.preventDefault(); fn(); };
  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="site-footer__grid">
        <nav aria-label="Quick links">
          <h2 className="site-footer__h">Quick links</h2>
          <ul>
            <li><a href="/#itinerary" onClick={go(onItinerary)}>Itinerary</a></li>
            <li><a href="#whole-trip" onClick={go(onMap)}>Whole-trip map</a></li>
            <li><a href="#trip-facts" onClick={go(onFacts)}>Trip facts</a></li>
            <li><a href="/tracker">Expenses</a></li>
            <li><a href="#top" onClick={go(onTop)}>Back to top</a></li>
          </ul>
        </nav>

        <div>
          <h2 className="site-footer__h">Ferry times</h2>
          <ul>
            <li><strong>{dateLabel(DAYS[0].date)}</strong>: check in at Geelong by 6:00 PM, sails 6:45 PM</li>
            <li><strong>{dateLabel(DAYS[1].date)}</strong>: arrive Devonport about 6:00 AM</li>
            <li><strong>{dateLabel(DAYS[10].date)}</strong>: at the Devonport terminal by about 4:30 PM, sails 6:45 PM</li>
            <li><strong>{dateLabel(DAYS[11].date)}</strong>: arrive Geelong about 6:00 AM</li>
          </ul>
        </div>

        <div>
          <h2 className="site-footer__h">Good to know</h2>
          <ul>
            <li>Christmas Day: most shops are closed, so stock up on 24 Dec.</li>
            <li>Monday 28 Dec is a public holiday. Book dinner ahead.</li>
            <li>A Parks Pass is needed at several national park stops. Buy it online beforehand.</li>
            <li>kunanyi / Mount Wellington is cold and windy. Bring layers.</li>
            <li>Emergency: call <a href="tel:000">000</a> (or 112 from a mobile).</li>
          </ul>
        </div>

        <div>
          <h2 className="site-footer__h">Phone numbers</h2>
          <ul>
            {KEY_CONTACTS.map((c) => (
              <li key={c.name}>{c.name}: <a href={tel(c.phone)}>{c.phone}</a></li>
            ))}
          </ul>
        </div>
      </div>

      <p className="site-footer__bar">
        Tasmania 2026 · {dateLabel(DAYS[0].date)} to {dateLabel(DAYS[DAYS.length - 1].date)} {DAYS[DAYS.length - 1].date.slice(0, 4)} · {TRAVELLERS.total} travellers · Private site for the trip party
      </p>
    </footer>
  );
}
