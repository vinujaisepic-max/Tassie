// Map wrapper. Only this file knows about MapLibre, so the provider can be swapped later.
import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Feature, Polygon } from "geojson";
import type { LngLat } from "../data/trip";
import tasmaniaData from "../data/tasmania.json";

export interface CameraTarget {
  center: LngLat;
  zoom: number;
  pitch: number;
  bearing: number;
}
export interface MapMarker {
  id: string;
  coordinates: LngLat;
  label: string;
  kind: "ferry" | "stop";
}
/** Which half of the screen the map should use: "right" means the subject sits in the right half. */
export type MapSide = "full" | "left" | "right";

interface Props {
  camera: CameraTarget;
  side: MapSide;
  isMobile: boolean;
  routes: LngLat[][];
  routesAhead: LngLat[][];
  markers: MapMarker[];
  activeMarkerId: string | null;
  durationMs: number;
  reducedMotion: boolean;
  theme: "light" | "dark";
  maskOpacity: number;
}

const KEY = import.meta.env.VITE_MAPTILER_KEY as string | undefined;

const TAS = tasmaniaData as { type: "MultiPolygon"; coordinates: number[][][][] };

// Everything except Tasmania: fading this in "removes" the mainland and leaves the island alone.
const MASK: Feature<Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [[[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]], ...TAS.coordinates.map((p) => p[0])],
  },
};
const MASK_COLOR = "#05070b";

// Offline fallback (no network needed): sea + real island outline, so pins and route still show
// if the satellite style fails to load (bad key, no signal, provider down).
const FALLBACK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: { island: { type: "geojson", data: { type: "Feature", properties: {}, geometry: TAS } } },
  layers: [
    { id: "sea", type: "background", paint: { "background-color": "#0f3a4a" } },
    { id: "land", type: "fill", source: "island", paint: { "fill-color": "#3f6b3c" } },
    { id: "coast", type: "line", source: "island", paint: { "line-color": "#7fb6a8", "line-width": 2 } },
  ],
};

function paddingFor(el: HTMLElement, side: MapSide, isMobile: boolean) {
  const w = el.clientWidth;
  const h = el.clientHeight;
  const none = { top: 0, bottom: 0, left: 0, right: 0 };
  if (side === "full") return none;
  // Mobile: map lives in the top 45% (text card covers the bottom 55%).
  if (isMobile) return { ...none, bottom: Math.round(h * 0.55) };
  return side === "right" ? { ...none, left: Math.round(w / 2) } : { ...none, right: Math.round(w / 2) };
}

export default function RouteMap3D(props: Props) {
  const { camera, side, isMobile, routes, routesAhead, markers, activeMarkerId, durationMs, reducedMotion, theme, maskOpacity } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const placedRef = useRef(false);
  const pinsRef = useRef<Map<string, HTMLElement>>(new Map());
  const initialCamera = useRef(camera);
  const [ready, setReady] = useState(false);

  // Create the map once.
  useEffect(() => {
    if (!containerRef.current) return;
    if (!KEY) console.warn("VITE_MAPTILER_KEY is not set: using a plain outline map.");
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: KEY
        ? `https://api.maptiler.com/maps/satellite/style.json?key=${KEY}`
        : "https://demotiles.maplibre.org/style.json",
      center: initialCamera.current.center,
      zoom: initialCamera.current.zoom,
      pitch: initialCamera.current.pitch,
      bearing: initialCamera.current.bearing,
      maxPitch: 80,
      interactive: false,
      attributionControl: { compact: true },
    });
    mapRef.current = map;

    let styleOk = false;
    let usedFallback = false;
    const setup = () => {
      styleOk = true;
      if (KEY && !usedFallback && !map.getSource("terrain")) {
        map.addSource("terrain", {
          type: "raster-dem",
          url: `https://api.maptiler.com/tiles/terrain-rgb-v2/tiles.json?key=${KEY}`,
          tileSize: 256,
        });
        map.setTerrain({ source: "terrain", exaggeration: 1.4 });
      }
      if (!map.getSource("mask")) {
        map.addSource("mask", { type: "geojson", data: MASK });
        map.addLayer({
          id: "mask-fill",
          type: "fill",
          source: "mask",
          paint: { "fill-color": MASK_COLOR, "fill-opacity": 0, "fill-opacity-transition": { duration: 1100, delay: 0 } },
        });
      }
      if (!map.getSource("route-ahead")) {
        map.addSource("route-ahead", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        map.addLayer({
          id: "route-ahead-line",
          type: "line",
          source: "route-ahead",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": "#ffffff", "line-opacity": 0.45, "line-width": 2.5, "line-dasharray": [1.2, 2] },
        });
      }
      if (!map.getSource("route")) {
        map.addSource("route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        map.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": "#e07a5f", "line-width": 4 },
        });
      }
      setReady(true);
    };
    map.on("style.load", setup);
    map.on("error", () => {
      if (!styleOk && !usedFallback) {
        usedFallback = true;
        console.warn("Map style failed to load: switching to the offline fallback map.");
        map.setStyle(FALLBACK_STYLE);
      }
    });

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      pinsRef.current.clear();
      map.remove();
      mapRef.current = null;
      placedRef.current = false;
      setReady(false);
    };
  }, []);

  // Pins (DOM markers: outer element is positioned by MapLibre, inner .pin is styled by us).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const created: maplibregl.Marker[] = [];
    markers.forEach((m) => {
      const outer = document.createElement("div");
      outer.setAttribute("aria-hidden", "true");
      const pin = document.createElement("div");
      pin.className = `pin ${m.kind === "ferry" ? "pin--ferry" : ""}`;
      const label = document.createElement("span");
      label.className = "pin__label";
      label.textContent = m.label;
      pin.appendChild(label);
      outer.appendChild(pin);
      pinsRef.current.set(m.id, pin);
      created.push(new maplibregl.Marker({ element: outer }).setLngLat(m.coordinates).addTo(map));
    });
    return () => {
      created.forEach((c) => c.remove());
      pinsRef.current.clear();
    };
  }, [ready, markers]);

  useEffect(() => {
    pinsRef.current.forEach((el, id) => el.classList.toggle("is-active", id === activeMarkerId));
  }, [ready, markers, activeMarkerId]);

  // Route lines: done (bright, themed) and still to come (faint dashes).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const toData = (lines: LngLat[][]) => ({
      type: "Feature" as const,
      properties: {},
      geometry: { type: "MultiLineString" as const, coordinates: lines.filter((l) => l.length >= 2) },
    });
    (map.getSource("route") as maplibregl.GeoJSONSource | undefined)?.setData(toData(routes));
    (map.getSource("route-ahead") as maplibregl.GeoJSONSource | undefined)?.setData(toData(routesAhead));
    const color = getComputedStyle(document.documentElement).getPropertyValue("--accent-warm").trim();
    map.setPaintProperty("route-line", "line-color", color || "#e07a5f");
  }, [ready, routes, routesAhead, theme]);

  // Mainland mask (island isolation).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !map.getLayer("mask-fill")) return;
    map.setPaintProperty("mask-fill", "fill-opacity-transition", { duration: reducedMotion ? 0 : 1100, delay: 0 });
    map.setPaintProperty("mask-fill", "fill-opacity", maskOpacity);
  }, [ready, maskOpacity, reducedMotion]);

  // Drone camera.
  useEffect(() => {
    const map = mapRef.current;
    const el = containerRef.current;
    if (!map || !el || !ready) return;
    const target = {
      center: camera.center,
      zoom: camera.zoom,
      pitch: camera.pitch,
      bearing: camera.bearing,
      padding: paddingFor(el, side, isMobile),
    };
    if (!placedRef.current || reducedMotion || durationMs <= 0) {
      map.jumpTo(target);
      placedRef.current = true;
    } else {
      map.flyTo({ ...target, duration: durationMs, curve: 1.3, essential: true });
    }
  }, [ready, camera, side, isMobile, durationMs, reducedMotion]);

  return <div ref={containerRef} className="map-root" aria-hidden="true" />;
}
