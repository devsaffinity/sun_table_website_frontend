import { CLOUDS_CLEAR_AT, NOW, Place, fmtTime } from "./data";

export type Weather = "sunny" | "cloudy";

/** The window of direct sun once weather is taken into account. */
export function sunWindow(place: Place, weather: Weather): [number, number] | null {
  const [rawStart, end] = place.sun;
  const start = weather === "cloudy" ? Math.max(rawStart, CLOUDS_CLEAR_AT) : rawStart;
  return start < end ? [start, end] : null;
}

export function isSunnyAt(place: Place, time: number, weather: Weather) {
  const w = sunWindow(place, weather);
  return !!w && time >= w[0] && time < w[1];
}

export type SunStatus = {
  sunny: boolean;
  label: string;
  /** minutes until sun arrives (if shaded and sun is still coming) */
  arrivesIn?: number;
  window: [number, number] | null;
};

export function sunStatus(place: Place, time: number, weather: Weather): SunStatus {
  const w = sunWindow(place, weather);
  if (!w) return { sunny: false, label: "No more sun today", window: null };
  const [start, end] = w;
  if (time >= start && time < end) {
    // Viewing the future and it was shaded "now": show the full window.
    if (time > NOW && !isSunnyAt(place, NOW, weather)) {
      return { sunny: true, label: `Sunny ${fmtTime(start)} to ${fmtTime(end)}`, window: w };
    }
    return { sunny: true, label: `Sun until ${fmtTime(end)}`, window: w };
  }
  if (time < start) {
    return { sunny: false, label: `Sun from ${fmtTime(start)}`, arrivesIn: start - time, window: w };
  }
  return { sunny: false, label: "No more sun today", window: w };
}

/** Next moment any of these places gets sun, after `time`. */
export function nextSun(places: Place[], time: number, weather: Weather) {
  let best: { place: Place; at: number } | null = null;
  for (const p of places) {
    const w = sunWindow(p, weather);
    if (!w) continue;
    if (w[0] > time && (!best || w[0] < best.at)) best = { place: p, at: w[0] };
  }
  return best;
}
