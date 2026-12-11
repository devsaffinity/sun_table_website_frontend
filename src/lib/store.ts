"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_AREA } from "./data";
import type { Weather } from "./sun";

export type User = { name: string; email: string };
export type LocationState = "unknown" | "granted" | "denied";
export type Filter = "all" | "sunny" | "cafe" | "restaurant";

type Settings = {
  units: "metres" | "miles";
  mapStyle: "dark" | "light";
  liveLocation: boolean;
  sunAlerts: boolean;
  defaultArea: string;
};

type State = {
  hydrated: boolean;
  user: User | null;
  pendingEmail: string;
  favorites: string[];
  settings: Settings;
  location: LocationState;
  areaId: string;
  weather: Weather;

  // UI state (not persisted)
  offset: number;
  selectedId: string | null;
  filter: Filter;
  searchQuery: string;

  signIn: (user: User) => void;
  signOut: () => void;
  setPendingEmail: (email: string) => void;
  toggleFavorite: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  setLocation: (l: LocationState) => void;
  setArea: (id: string) => void;
  setWeather: (w: Weather) => void;
  setOffset: (o: number) => void;
  select: (id: string | null) => void;
  setFilter: (f: Filter) => void;
  setSearchQuery: (q: string) => void;
};

export const useApp = create<State>()(
  persist(
    (set) => ({
      hydrated: false,
      user: null,
      pendingEmail: "",
      favorites: ["minimes", "le-coin", "lumiere", "sablon"],
      settings: {
        units: "metres",
        mapStyle: "dark",
        liveLocation: true,
        sunAlerts: false,
        defaultArea: DEFAULT_AREA,
      },
      location: "unknown",
      areaId: DEFAULT_AREA,
      weather: "sunny",

      offset: 0,
      selectedId: null,
      filter: "all",
      searchQuery: "",

      signIn: (user) => set({ user }),
      signOut: () => set({ user: null, location: "unknown", selectedId: null }),
      setPendingEmail: (pendingEmail) => set({ pendingEmail }),
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id],
        })),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      setLocation: (location) => set({ location }),
      setArea: (areaId) => set({ areaId, selectedId: null }),
      setWeather: (weather) => set({ weather }),
      setOffset: (offset) => set({ offset }),
      select: (selectedId) => set({ selectedId }),
      setFilter: (filter) => set({ filter }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
    }),
    {
      name: "suntable",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        user: s.user,
        pendingEmail: s.pendingEmail,
        favorites: s.favorites,
        settings: s.settings,
        location: s.location,
        areaId: s.areaId,
      }),
      onRehydrateStorage: () => () => {
        useApp.setState({ hydrated: true });
      },
    },
  ),
);
