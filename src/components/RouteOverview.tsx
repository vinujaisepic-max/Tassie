// "The whole trip" map: all of Tasmania, the full route, and the overnight stops.
// Desktop: hover a stop. Touch: tap a stop. A branch drops down with the place, hotel and a Google Maps button.
// Behind it, the sea fades out toward the edges and a few quiet looping scenes play (ferry crossing, Sydney to Hobart
// yachts, a humpback whale, dolphins, an albatross). They are drawn top-down like a chart, sit beneath the route and pins,
// ignore the pointer, and pause when off-screen or when reduced motion is on.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import tasmania from "../data/tasmania.json";
import { DAYS, PINS, STOP_INFO, mapsSearch, smoothPath } from "../data/trip";
import { useReducedMotion } from "../hooks/useMediaQuery";

const W = 1400, H = 1000, CX = 700, CY = 500, LNG0 = 146.55, LAT0 = -42.15, KL = 137.5;
const KR = KL / (Math.PI / 180);
const ym = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const P = (lng: number, lat: number): [number, number] => [CX + (lng - LNG0) * KL, CY - (ym(lat) - ym(LAT0)) * KR];
const pt = (lng: number, lat: number) => { const [x, y] = P(lng, lat); return `${x.toFixed(1)},${y.toFixed(1)}`; };
const poly = (pts: [number, number][]) => "M" + pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join("L");

const TAS = tasmania as { coordinates: number[][][][] };
const ISLAND_D = TAS.coordinates.map((p) => poly(p[0].map(([lng, lat]) => P(lng, lat))) + "Z").join("");

// Land legs only (day 1 and 12 are the same sea crossing)
const LAND = DAYS.filter((d) => !d.seaCrossing).map((d) => poly(smoothPath(d.path).map(([a, b]) => P(a, b))));
const SEA_LEG = poly(smoothPath(DAYS[0].path).map(([a, b]) => P(a, b)));

const FERRY_PATH = `M${pt(145.15, -39.5)}C${pt(145.5, -40.0)} ${pt(146.0, -40.6)} ${pt(146.3, -41.06)}`;
const YACHT_PATH = `M${pt(149.7, -40.0)}C${pt(149.3, -41.2)} ${pt(149.0, -42.2)} ${pt(148.7, -42.9)}C${pt(148.5, -43.3)} ${pt(148.1, -43.5)} ${pt(147.7, -43.55)}`;
const WHALE_PATH = `M${pt(144.2, -42.0)}C${pt(144.2, -42.9)} ${pt(144.7, -43.6)} ${pt(145.5, -43.95)}`;
const DOLPHIN_PATH = `M${pt(146.9, -40.1)}C${pt(147.5, -40.3)} ${pt(148.1, -40.25)} ${pt(148.7, -40.1)}`;
const [BX, BY] = P(144.5, -40.9);
const BIRD_PATH = `M${BX - 95},${BY - 30}a95,38 0 1,0 190,0a95,38 0 1,0 -190,0`;
const HILLS: [number, number, number, number][] = [
  [146.35, -41.95, 70, 50], [145.95, -41.65, 45, 35], [147.95, -41.45, 48, 38], [146.2, -43.0, 55, 40], [145.4, -42.1, 40, 50],
].map(([lng, lat, rx, ry]) => [...P(lng, lat), rx, ry] as [number, number, number, number]);
const SWELL: [number, number][] = [
  [180, 330], [250, 640], [330, 140], [395, 860], [470, 90], [1010, 250], [1090, 560], [1150, 380], [1230, 700], [880, 880],
  [560, 925], [760, 70], [1180, 150], [300, 470], [1000, 820], [640, 40],
];
const LABEL: Record<string, string> = { devonport: "top", granary: "left", launceston: "right", sthelens: "bottom", hobart: "bottom", strahan: "left" };
const SPIN = ["#e9573f", "#f2b632", "#3a86c8", "#d94f9a"];

function Silhouettes() {
  return (
    <>
      {/* Spirit of Tasmania crossing Bass Strait */}
      <g opacity="0">
        <animateMotion dur="26s" repeatCount="indefinite" rotate="auto" path={FERRY_PATH} />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.14;0.86;1" dur="26s" repeatCount="indefinite" />
        <g className="wake"><path d="M-34,0L-120,-15M-34,0L-120,15" /></g>
        <path d="M-32,0Q-32,-9 -18,-10L22,-10Q38,-9 48,0Q38,9 22,10L-18,10Q-32,9 -32,0Z" fill="#1d3557" />
        <rect x="-24" y="-7" width="44" height="14" rx="3.5" fill="#f4f1ea" />
        <rect x="-16" y="-4.5" width="24" height="9" rx="2" fill="#cfd9df" />
        <rect x="-1" y="-3.5" width="8" height="7" rx="1.5" fill="#c7402d" />
        <path d="M31,-4.5L43,0L31,4.5Z" fill="#f4f1ea" />
      </g>

      {/* Sydney to Hobart yachts, racing south down the east coast */}
      {SPIN.map((c, i) => (
        <g key={c} opacity="0" transform={`scale(${0.95 + (i % 2) * 0.18})`} className="yacht">
          <animateMotion dur="34s" begin={`${-i * 8.5}s`} repeatCount="indefinite" rotate="auto" path={YACHT_PATH} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" dur="34s" begin={`${-i * 8.5}s`} repeatCount="indefinite" />
          <path className="wake" d="M-16,0L-46,-6M-16,0L-46,6" />
          <path d="M20,0Q9,-5.5 -15,-4L-15,4Q9,5.5 20,0Z" fill="#f4f1ea" />
          <path d="M-12,0Q-3,-13 9,-16Q5,-6 -12,0Z" fill="#fff" />
          <path d="M18,0C28,-15 44,-9 37,2C44,13 28,15 18,0Z" fill={c} />
        </g>
      ))}

      {/* Humpback whale, southbound for summer */}
      <g opacity="0" className="whale" transform="scale(.8)">
        <animateMotion dur="52s" repeatCount="indefinite" rotate="auto" path={WHALE_PATH} />
        <animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.12;0.88;1" dur="52s" repeatCount="indefinite" />
        <path className="wake" d="M-60,0L-140,-18M-60,0L-140,18" />
        <path d="M64,0C50,-9 22,-12 -20,-10C-46,-9 -64,-5 -80,-2L-98,-13C-102,-6 -100,-3 -94,0C-100,3 -102,6 -98,13L-80,2C-64,5 -46,9 -20,10C22,12 50,9 64,0Z" fill="#2c3d49" />
        <path d="M18,-9C28,-30 46,-44 62,-50C54,-31 42,-17 30,-8Z M18,9C28,30 46,44 62,50C54,31 42,17 30,8Z" fill="#3a4f5d" />
        <path d="M60,0C40,-4 0,-5 -40,-3C0,0 40,3 60,0Z" fill="#8fa5b1" opacity=".5" />
        <g className="spout"><circle cx="34" cy="0" r="5" /><circle cx="34" cy="0" r="5" /><circle cx="34" cy="0" r="5" /></g>
      </g>

      {/* Dolphin pod in Bass Strait */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} opacity="0" className="dolphin">
          <animateMotion dur="21s" begin={`${-i * 1.6}s`} repeatCount="indefinite" rotate="auto" path={DOLPHIN_PATH} />
          <animate attributeName="opacity" values="0;0.95;0.95;0" keyTimes="0;0.12;0.88;1" dur="21s" begin={`${-i * 1.6}s`} repeatCount="indefinite" />
          <g transform={`translate(0 ${(i % 2 ? 1 : -1) * (7 + i * 3)})`}>
            <path className="wake" d="M-8,0L-30,-4M-8,0L-30,4" />
            <path d="M17,0C11,-4 3,-5 -8,-3L-19,-9L-14,0L-19,9L-8,3C3,5 11,4 17,0Z" fill="#33505e" />
            <path d="M5,-4L1,-10L-2,-4Z M5,4L1,10L-2,4Z" fill="#33505e" />
          </g>
        </g>
      ))}

      {/* Albatross riding the wind off the north-west cape */}
      {[0, 1].map((i) => (
        <g key={i} className="bird">
          <animateMotion dur="19s" begin={`${-i * 9.5}s`} repeatCount="indefinite" rotate="auto" path={BIRD_PATH} />
          <ellipse cx="2" cy="9" rx="9" ry="3" fill="#000" opacity=".12" transform="translate(0 6)" />
          <path className="wing" d="M-1,-2C2,-10 4,-22 -2,-38C-5,-25 -9,-12 -9,-2Z M-1,2C2,10 4,22 -2,38C-5,25 -9,12 -9,2Z" fill="#f6f4ee" />
          <ellipse cx="1" cy="0" rx="9" ry="2.8" fill="#f6f4ee" />
          <path d="M-8,0L-16,-3L-16,3Z" fill="#e5e1d6" />
        </g>
      ))}
    </>
  );
}

export default function RouteOverview() {
  const rootRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<string | null>(null);
  const [drawn, setDrawn] = useState(false);
  const leaveTimer = useRef<number | undefined>(undefined);

  const pins = useMemo(() => STOP_INFO.map((s) => {
    const pin = PINS.find((p) => p.id === s.pin)!;
    const [x, y] = P(pin.lngLat[0], pin.lngLat[1]);
    return { ...s, left: (x / W) * 100, top: (y / H) * 100 };
  }), []);

  // Pause the scenes when off-screen / hidden / reduced motion, and draw the route once on first view.
  useEffect(() => {
    const svg = animRef.current, root = rootRef.current;
    if (!svg || !root) return;
    const pause = () => { svg.pauseAnimations(); root.classList.add("is-paused"); };
    const play = () => { if (!reduced) { svg.unpauseAnimations(); root.classList.remove("is-paused"); } };
    if (reduced) { svg.setCurrentTime(9); pause(); setDrawn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); setDrawn(true); } else pause(); }, { threshold: 0.15 });
    io.observe(root);
    const vis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [reduced]);

  useEffect(() => {
    const down = (e: PointerEvent) => { if (!(e.target as Element).closest(".pin")) setOpen(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, []);

  // Keep the hanging card inside the screen.
  useLayoutEffect(() => {
    if (!open) return;
    const card = rootRef.current?.querySelector<HTMLElement>(".callout__card");
    if (!card) return;
    card.style.setProperty("--shift", "0px");
    const r = card.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    const shift = r.left < 10 ? 10 - r.left : r.right > vw - 10 ? vw - 10 - r.right : 0;
    card.style.setProperty("--shift", `${shift}px`);
    card.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);

  return (
    <div className={`ov ${drawn ? "is-drawn" : ""}`} ref={rootRef}>
      <header className="ov__head">
        <p className="card__kicker">The whole trip</p>
        <h2 className="card__title">Tasmania, start to finish</h2>
        <p className="ov__hint">
          <span className="hint-hover">Hover over a stop</span><span className="hint-touch">Tap a stop</span> for the hotel and a Google Maps link.
        </p>
      </header>

      <div className="ov__clip">
        <div className="stage">
          {/* 1. sea (static, fades out toward the edges) */}
          <svg className="layer sea" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <defs>
              <radialGradient id="seaG" gradientUnits="userSpaceOnUse" cx={CX} cy={CY} r="620" gradientTransform={`translate(${CX} ${CY}) scale(1 .82) translate(${-CX} ${-CY})`}>
                <stop offset="0" style={{ stopColor: "var(--sea-a)" }} />
                <stop offset=".55" style={{ stopColor: "var(--sea-b)" }} />
                <stop offset="1" style={{ stopColor: "var(--sea-b)" }} />
              </radialGradient>
              <filter id="shallows" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14" /></filter>
            </defs>
            <rect width={W} height={H} fill="url(#seaG)" />
            <path d={ISLAND_D} fill="none" strokeWidth="46" strokeLinejoin="round" filter="url(#shallows)" style={{ stroke: "var(--shallow)" }} opacity=".7" />
            <g className="sealabels" fontStyle="italic">
              <text x="790" y="132" textAnchor="middle">BASS STRAIT</text>
              <text x="1040" y="500" textAnchor="middle" transform="rotate(90 1040 500)">TASMAN SEA</text>
              <text x="700" y="880" textAnchor="middle">SOUTHERN OCEAN</text>
            </g>
          </svg>

          {/* 2. looping scenes (quiet, behind land and pins) */}
          <svg ref={animRef} className="layer anim" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <g className="swells">
              {SWELL.map(([x, y], i) => (
                <g key={i} className={`swell swell-${i % 3}${x < 360 || x > 1050 ? " far" : ""}`}>
                  <path d={`M${x},${y}q14,-6 28,0t28,0t28,0t28,0`} />
                </g>
              ))}
            </g>
            <Silhouettes />
          </svg>

          {/* 3. land and route (static) */}
          <svg className="layer land" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <defs>
              <linearGradient id="landG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" style={{ stopColor: "var(--land-a)" }} /><stop offset="1" style={{ stopColor: "var(--land-b)" }} />
              </linearGradient>
              {HILLS.map((_, i) => (
                <radialGradient key={i} id={`hill${i}`}><stop offset="0" style={{ stopColor: "var(--land-hi)" }} stopOpacity=".7" /><stop offset="1" style={{ stopColor: "var(--land-hi)" }} stopOpacity="0" /></radialGradient>
              ))}
              <clipPath id="isle"><path d={ISLAND_D} /></clipPath>
            </defs>
            <path d={ISLAND_D} fill="url(#landG)" />
            <g clipPath="url(#isle)">{HILLS.map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx * 1.7} ry={ry * 1.7} fill={`url(#hill${i})`} />)}</g>
            <path d={ISLAND_D} fill="none" strokeWidth="2.2" strokeLinejoin="round" style={{ stroke: "var(--coast)" }} />
            <path d={SEA_LEG} className="route route--sea" pathLength={1} />
            {LAND.map((d, i) => <path key={i} d={d} className="route" pathLength={1} style={{ transitionDelay: `${i * 0.22}s` }} />)}
          </svg>

          {/* 4. stops */}
          {pins.map((p) => {
            const isOpen = open === p.pin;
            return (
              <div
                key={p.pin}
                className={`pin ${isOpen ? "is-open" : ""}`}
                style={{ left: `${p.left}%`, top: `${p.top}%` }}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") { window.clearTimeout(leaveTimer.current); setOpen(p.pin); } }}
                onPointerLeave={(e) => { if (e.pointerType === "mouse") leaveTimer.current = window.setTimeout(() => setOpen((o) => (o === p.pin ? null : o)), 160); }}
              >
                <button
                  type="button"
                  className="pin__btn"
                  aria-expanded={isOpen}
                  aria-label={`${p.place}: ${p.name}`}
                  onClick={(e) => {
                    const t = (e.nativeEvent as PointerEvent).pointerType;
                    setOpen((o) => (t === "mouse" ? p.pin : o === p.pin ? null : p.pin));
                  }}
                >
                  <span className="pin__dot" />
                </button>
                <span className={`pin__town pin__town--${LABEL[p.pin] ?? "bottom"}`} aria-hidden="true">{p.place}</span>
                {isOpen && (
                  <div className="callout" role="group" aria-label={p.place}>
                    <span className="callout__stem" aria-hidden="true" />
                    <div className="callout__card">
                      <p className="callout__where">{p.place} · {p.dates}</p>
                      <p className="callout__name">{p.name}</p>
                      <a className="callout__btn" href={mapsSearch(p.query)} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} in Google Maps`}>
                        Google Maps<span aria-hidden="true"> ↗</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
