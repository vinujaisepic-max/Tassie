// Single source of truth for the trip. Coordinates are [longitude, latitude].
// Everything marked placeholder is NOT a confirmed itinerary stop.

export type LngLat = [number, number];

export const TRIP = {
  people: 10,
  start: "22 Dec 2026",
  end: "2 Jan 2027",
} as const;

// Port of Devonport (about 41.18 S, 146.37 E per the Australian Border Force port listing).
export const ARRIVAL = {
  name: "Devonport ferry terminal",
  coordinates: [146.37, -41.18] as LngLat,
};

// Whole-island framing (zoom is lower on narrow phone screens).
export const OVERVIEW = {
  center: [146.6, -41.75] as LngLat,
  zoom: 6.45,
  zoomMobile: 5.7,
  pitch: 0,
  bearing: 0,
};

export interface Stop {
  id: string;
  title: string;
  dateLabel: string;
  blurb: string;
  coordinates: LngLat;
  camera: { zoom: number; pitch: number; bearing: number };
  placeholder: boolean;
}

// Map sides alternate automatically: stop 1 = map right, stop 2 = map left, ...
export const STOPS: Stop[] = [
  {
    id: "devonport",
    title: "Devonport",
    dateLabel: "22 Dec 2026",
    blurb: "The ferry arrives and the road trip starts here.",
    coordinates: ARRIVAL.coordinates,
    camera: { zoom: 10.5, pitch: 62, bearing: 25 },
    placeholder: false,
  },
  {
    id: "stop-2",
    title: "Stop 2",
    dateLabel: "Date to be confirmed",
    blurb: "Details coming soon.",
    coordinates: [145.95, -41.65],
    camera: { zoom: 9.5, pitch: 65, bearing: -35 },
    placeholder: true,
  },
  {
    id: "stop-3",
    title: "Stop 3",
    dateLabel: "Date to be confirmed",
    blurb: "Details coming soon.",
    coordinates: [147.95, -41.65],
    camera: { zoom: 9.5, pitch: 65, bearing: 40 },
    placeholder: true,
  },
  {
    id: "stop-4",
    title: "Final stop",
    dateLabel: "Date to be confirmed",
    blurb: "Details coming soon.",
    coordinates: [147.33, -42.88],
    camera: { zoom: 9.5, pitch: 62, bearing: -20 },
    placeholder: true,
  },
];
