// Island isolation (step 4), Devonport zoom (step 5) and Act II (steps 6+: alternating split-screen drone tour).
// Steps 0-3 are the space scene; the map just sits parked on the island overview underneath.
import { useMemo } from "react";
import RouteMap3D, { type CameraTarget, type MapMarker, type MapSide } from "../components/RouteMap3D";
import StopPanel from "../components/StopPanel";
import { ARRIVAL, OVERVIEW, STOPS, TRIP } from "../data/route";

export const LEG_MS = 900; // under one second, as requested
export const ARRIVAL_MS = 1200;

interface Props {
  step: number;
  isMobile: boolean;
  reducedMotion: boolean;
  theme: "light" | "dark";
}

const NO_MARKERS: MapMarker[] = [];
const MARKERS: MapMarker[] = [
  { id: "ferry", coordinates: ARRIVAL.coordinates, label: "Ferry arrives", kind: "ferry" },
  ...STOPS.slice(1).map((s) => ({ id: s.id, coordinates: s.coordinates, label: s.title, kind: "stop" as const })),
];

export default function DroneRouteTour({ step, isMobile, reducedMotion, theme }: Props) {
  const stopIndex = step - 6;
  const inTour = stopIndex >= 0;

  const camera = useMemo<CameraTarget>(() => {
    if (step <= 4) return { center: OVERVIEW.center, zoom: isMobile ? OVERVIEW.zoomMobile : OVERVIEW.zoom, pitch: 0, bearing: 0 };
    if (step === 5) return { center: ARRIVAL.coordinates, zoom: 13, pitch: 62, bearing: -20 };
    const s = STOPS[stopIndex];
    return { center: s.coordinates, ...s.camera };
  }, [step, stopIndex, isMobile]);

  // Stop 1: map on the right, text on the left. Then alternate.
  const mapSide: MapSide = !inTour ? "full" : stopIndex % 2 === 0 ? "right" : "left";
  const panelSide = mapSide === "right" ? "left" : "right";

  const routes = useMemo(
    () => (inTour ? [STOPS.slice(0, stopIndex + 1).map((s) => s.coordinates)] : []),
    [inTour, stopIndex],
  );
  const routesAhead = useMemo(
    () => (inTour ? [STOPS.map((s) => s.coordinates)] : []),
    [inTour],
  );

  const activeMarkerId = step <= 4 ? null : step <= 6 ? "ferry" : STOPS[stopIndex].id;

  return (
    <>
      <RouteMap3D
        camera={camera}
        side={mapSide}
        isMobile={isMobile}
        routes={routes}
        routesAhead={routesAhead}
        markers={step >= 5 ? MARKERS : NO_MARKERS}
        activeMarkerId={activeMarkerId}
        durationMs={step === 5 ? ARRIVAL_MS : LEG_MS}
        maskOpacity={step === 4 ? 1 : 0}
        reducedMotion={reducedMotion}
        theme={theme}
      />
      {step === 5 && (
        <div className="caption">
          <p className="caption__kicker">{TRIP.start}</p>
          <p className="caption__title">Arriving in Devonport</p>
        </div>
      )}
      {inTour && <StopPanel stop={STOPS[stopIndex]} index={stopIndex} total={STOPS.length} side={panelSide} />}
    </>
  );
}

export const TOTAL_STEPS = 6 + STOPS.length;
