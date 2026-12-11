"use client";

import { useMemo } from "react";
import { NOW, PLACES, areaById } from "./data";
import { sunStatus } from "./sun";
import { useApp } from "./store";

/** Places in the current area with their sun status at the viewed time. */
export function useSunData() {
  const areaId = useApp((s) => s.areaId);
  const offset = useApp((s) => s.offset);
  const weather = useApp((s) => s.weather);
  const filter = useApp((s) => s.filter);

  return useMemo(() => {
    const area = areaById(areaId);
    const time = NOW + offset;
    const all = PLACES.filter((p) => p.area === area.scope).map((p) => ({ place: p, status: sunStatus(p, time, weather) }));
    all.sort((a, b) => Number(b.status.sunny) - Number(a.status.sunny) || a.place.distance - b.place.distance);
    const sunnyCount = all.filter((r) => r.status.sunny).length;
    const visible = all.filter((r) => {
      if (filter === "sunny") return r.status.sunny;
      if (filter === "cafe") return r.place.kind === "cafe";
      if (filter === "restaurant") return r.place.kind === "restaurant";
      return true;
    });
    return { area, time, offset, weather, all, visible, sunnyCount, shadedCount: all.length - sunnyCount, filter };
  }, [areaId, offset, weather, filter]);
}
