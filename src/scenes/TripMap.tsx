// The map behind the page: island overview, then it follows the day in view.
import { useMemo } from "react";
import RouteMap3D, { type CameraTarget, type MapMarker, type MapSide } from "../components/RouteMap3D";
import type { View } from "../components/DayScroller";
import { DAYS, OVERVIEW, PINS, smoothPath, type Day, type LngLat } from "../data/trip";

const D2R = Math.PI / 180;
const ALL_ROUTES: LngLat[][] = DAYS.map((d) => smoothPath(d.path));
const MARKERS: MapMarker[] = PINS.map((p) => ({ id: p.id, coordinates: p.lngLat, label: p.label, kind: p.ferry ? "ferry" : "stop" }));
const NO_MARKERS: MapMarker[] = [];

function fitCamera(day: Day, index: number, isMobile: boolean): CameraTarget {
  const bearing = index % 2 === 0 ? 18 : -18;
  if (day.focus) return day.focus;
  const lngs = day.path.map((p) => p[0]);
  const lats = day.path.map((p) => p[1]);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs), minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const dLng = Math.max(0.02, maxLng - minLng), dLat = Math.max(0.02, maxLat - minLat);
  const lat0 = (minLat + maxLat) / 2;
  const w = isMobile ? window.innerWidth * 0.8 : window.innerWidth * 0.4;
  const h = isMobile ? window.innerHeight * 0.36 : window.innerHeight * 0.74;
  const zx = Math.log2((w * 360) / (512 * dLng));
  const zy = Math.log2((h * 360 * Math.cos(lat0 * D2R)) / (512 * dLat));
  const zoom = Math.max(5.2, Math.min(11.5, Math.min(zx, zy) - 0.5));
  return { center: [(minLng + maxLng) / 2, (minLat + maxLat) / 2], zoom, pitch: 45, bearing };
}

interface Props { view: View; isMobile: boolean; reducedMotion: boolean; theme: "light" | "dark" }

export default function TripMap({ view, isMobile, reducedMotion, theme }: Props) {
  const dayIndex = view.kind === "day" ? view.index : view.kind === "overview" ? DAYS.length - 1 : -1;

  const camera = useMemo<CameraTarget>(() => {
    if (dayIndex < 0) return { center: OVERVIEW.center, zoom: isMobile ? OVERVIEW.zoomMobile : OVERVIEW.zoom, pitch: 0, bearing: 0 };
    return fitCamera(DAYS[dayIndex], dayIndex, isMobile);
  }, [dayIndex, isMobile]);

  const side: MapSide = dayIndex < 0 ? "full" : dayIndex % 2 === 0 ? "right" : "left";
  const routes = useMemo(() => (dayIndex < 0 ? [] : ALL_ROUTES.slice(0, dayIndex + 1)), [dayIndex]);

  return (
    <RouteMap3D
      camera={camera}
      side={side}
      isMobile={isMobile}
      routes={routes}
      routesAhead={dayIndex < 0 ? [] : ALL_ROUTES}
      markers={dayIndex < 0 ? NO_MARKERS : MARKERS}
      activeMarkerId={dayIndex < 0 ? null : DAYS[dayIndex].pin}
      durationMs={dayIndex === 0 ? 1200 : 900}
      reducedMotion={reducedMotion}
      theme={theme}
      maskOpacity={view.kind === "iso" ? 1 : 0}
    />
  );
}
