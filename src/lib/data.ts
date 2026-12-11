export type Kind = "cafe" | "restaurant";

export type Place = {
  id: string;
  name: string;
  kind: Kind;
  street: string;
  postcode: string;
  /** distance from the user, in metres */
  distance: number;
  /** position on the map artwork, in % of its width / height */
  x: number;
  y: number;
  /** minutes since midnight when direct sun is on the terrace */
  sun: [number, number];
  area: "centre" | "anderlecht";
};

export type Area = {
  id: string;
  name: string;
  city: string;
  /** which set of places this area shows */
  scope: "centre" | "anderlecht";
  /** point on the map to centre on, in % */
  focus: { x: number; y: number };
  terraces: number;
};

/** Demo clock: the designs are built around a sunny afternoon at 14:30 in Brussels. */
export const NOW = 14 * 60 + 30;
export const SUNRISE = 6 * 60 + 12;
export const SUNSET = 21 * 60 + 30;
export const MAX_AHEAD = 180;
/** On a cloudy day, the sky clears at this time. */
export const CLOUDS_CLEAR_AT = 15 * 60 + 45;
export const CLEAR_SKIES_UNTIL = 19 * 60;

export const t = (h: number, m = 0) => h * 60 + m;

export const PLACES: Place[] = [
  { id: "minimes", name: "Café des Minimes", kind: "cafe", street: "Rue des Minimes 32", postcode: "1000 Brussels", distance: 450, x: 49.6, y: 35.7, sun: [t(11, 40), t(18, 35)], area: "centre" },
  { id: "lumiere", name: "Café Lumière", kind: "cafe", street: "Rue Dansaert 41", postcode: "1000 Brussels", distance: 300, x: 28.6, y: 27.4, sun: [t(10, 30), t(19, 10)], area: "centre" },
  { id: "petite-terrasse", name: "La Petite Terrasse", kind: "restaurant", street: "Rue du Midi 15", postcode: "1000 Brussels", distance: 350, x: 23.9, y: 50, sun: [t(9, 50), t(16, 40)], area: "centre" },
  { id: "sablon", name: "Brasserie du Sablon", kind: "restaurant", street: "Grand Sablon 8", postcode: "1000 Brussels", distance: 600, x: 72.5, y: 66.6, sun: [t(11, 0), t(17, 50)], area: "centre" },
  { id: "noord", name: "Kaffee Noord", kind: "cafe", street: "Place Ste-Catherine 3", postcode: "1000 Brussels", distance: 700, x: 17.2, y: 14.4, sun: [t(12, 30), t(18, 5)], area: "centre" },
  { id: "le-coin", name: "Brasserie Le Coin", kind: "restaurant", street: "Place Saint-Géry 5", postcode: "1000 Brussels", distance: 250, x: 57.3, y: 51.2, sun: [t(16, 10), t(20, 20)], area: "centre" },
  { id: "fleur", name: "Café Fleur", kind: "cafe", street: "Rue des Bouchers 12", postcode: "1000 Brussels", distance: 400, x: 17.2, y: 66.6, sun: [t(17, 0), t(20, 50)], area: "centre" },
  { id: "marche", name: "Le Marché", kind: "restaurant", street: "Rue au Beurre 7", postcode: "1000 Brussels", distance: 380, x: 41, y: 55.9, sun: [t(10, 0), t(18, 20)], area: "centre" },
  { id: "royal", name: "Royal Terrace", kind: "restaurant", street: "Rue Royale 70", postcode: "1000 Brussels", distance: 900, x: 90.6, y: 35.7, sun: [t(11, 0), t(19, 40)], area: "centre" },
  { id: "kiosk", name: "Kiosque du Parc", kind: "cafe", street: "Parc de Bruxelles", postcode: "1000 Brussels", distance: 820, x: 78.2, y: 21.5, sun: [t(15, 30), t(19, 30)], area: "centre" },
  { id: "arlequin", name: "Café Arlequin", kind: "cafe", street: "Rue de la Montagne 18", postcode: "1000 Brussels", distance: 520, x: 63, y: 35.7, sun: [t(18, 0), t(20, 40)], area: "centre" },
  { id: "petit-bistro", name: "Le Petit Bistro", kind: "restaurant", street: "Rue Neuve 112", postcode: "1000 Brussels", distance: 480, x: 11.5, y: 39.3, sun: [t(15, 50), t(19, 0)], area: "centre" },
  { id: "mont-des-arts", name: "Café Mont des Arts", kind: "cafe", street: "Mont des Arts 2", postcode: "1000 Brussels", distance: 760, x: 84, y: 50, sun: [t(10, 15), t(15, 55)], area: "centre" },
  { id: "bourse", name: "Café de la Bourse", kind: "cafe", street: "Place de la Bourse 4", postcode: "1000 Brussels", distance: 420, x: 28.6, y: 76.1, sun: [t(12, 0), t(16, 0)], area: "centre" },
  { id: "bistro-sablon", name: "Bistro Sablon", kind: "restaurant", street: "Rue Lebeau 21", postcode: "1000 Brussels", distance: 840, x: 85.9, y: 85.6, sun: [t(18, 10), t(21, 0)], area: "centre" },
  // Anderlecht: all shaded at 14:30
  { id: "brel", name: "Café Brel", kind: "cafe", street: "Place de la Vaillance 12", postcode: "1070 Anderlecht", distance: 2100, x: 40, y: 35.7, sun: [t(15, 20), t(19, 0)], area: "anderlecht" },
  { id: "vieille-halle", name: "La Vieille Halle", kind: "cafe", street: "Rue Wayez 40", postcode: "1070 Anderlecht", distance: 2400, x: 68.7, y: 42.9, sun: [t(16, 0), t(19, 30)], area: "anderlecht" },
  { id: "saint-guidon", name: "Brasserie Saint-Guidon", kind: "restaurant", street: "Rue Saint-Guidon 3", postcode: "1070 Anderlecht", distance: 2600, x: 55.3, y: 59.5, sun: [t(17, 10), t(20, 0)], area: "anderlecht" },
];

export const AREAS: Area[] = [
  { id: "brussels-centre", name: "Brussels centre", city: "1000 Brussels", scope: "centre", focus: { x: 50, y: 50 }, terraces: 15 },
  { id: "grand-place", name: "Grand-Place", city: "1000 Brussels", scope: "centre", focus: { x: 27, y: 63 }, terraces: 24 },
  { id: "grand-sablon", name: "Grand Sablon", city: "1000 Brussels", scope: "centre", focus: { x: 78, y: 75 }, terraces: 11 },
  { id: "grand-beguinage", name: "Place du Grand Béguinage", city: "1000 Brussels", scope: "centre", focus: { x: 22, y: 20 }, terraces: 6 },
  { id: "sainte-catherine", name: "Sainte-Catherine", city: "1000 Brussels", scope: "centre", focus: { x: 18, y: 15 }, terraces: 9 },
  { id: "saint-gery", name: "Saint-Géry", city: "1000 Brussels", scope: "centre", focus: { x: 55, y: 48 }, terraces: 7 },
  { id: "anderlecht", name: "Anderlecht", city: "1070 Brussels", scope: "anderlecht", focus: { x: 50, y: 50 }, terraces: 3 },
];

export const DEFAULT_AREA = "brussels-centre";

export const placeById = (id: string | null | undefined) => PLACES.find((p) => p.id === id);
export const areaById = (id: string | null | undefined) => AREAS.find((a) => a.id === id) ?? AREAS[0];

export function fmtTime(min: number) {
  const m = Math.round(min);
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function fmtDuration(min: number) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${String(m).padStart(2, "0")} min`;
}

export function fmtDistance(metres: number, units: "metres" | "miles") {
  if (units === "miles") return `${(metres / 1609).toFixed(1)} mi`;
  if (metres >= 1000) return `${(metres / 1000).toFixed(1)} km`;
  return `${metres} m`;
}

export const walkMinutes = (metres: number) => Math.max(1, Math.round(metres / 75));

export const kindLabel = (k: Kind) => (k === "cafe" ? "Cafe" : "Restaurant");
