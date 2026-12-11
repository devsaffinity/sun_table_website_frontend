"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Cloud } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chips } from "@/components/ui/Controls";
import { CLOUDS_CLEAR_AT, DEFAULT_AREA, MAX_AHEAD, NOW, fmtTime } from "@/lib/data";
import { nextSun } from "@/lib/sun";
import { useApp, type Filter } from "@/lib/store";
import { useSunData } from "@/lib/useSun";
import { PlaceCard } from "./PlaceCard";
import { SunCard } from "./SunCard";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "sunny", label: "Sunny now" },
  { value: "cafe", label: "Cafes" },
  { value: "restaurant", label: "Restaurants" },
];

export function Sidebar() {
  const data = useSunData();
  const { area, time, offset, weather, visible, all, sunnyCount, shadedCount, filter } = data;
  const selectedId = useApp((s) => s.selectedId);
  const select = useApp((s) => s.select);
  const setFilter = useApp((s) => s.setFilter);
  const setOffset = useApp((s) => s.setOffset);

  const isDefault = area.id === DEFAULT_AREA;
  const noSunAtAll = weather === "cloudy" && sunnyCount === 0;

  let title = "Sunny terraces near you";
  let sub: React.ReactNode = (
    <>
      {area.name} <Dot /> {sunnyCount} sunny, {shadedCount} shaded <Dot /> Updated just now
    </>
  );
  if (!isDefault) {
    title = area.name;
    sub = (
      <>
        {all.length} terraces with outdoor seating <Dot /> {sunnyCount} sunny
      </>
    );
  } else if (noSunAtAll) {
    title = offset === 0 ? "No direct sun right now" : `No direct sun at ${fmtTime(time)}`;
    sub = (
      <>
        Cloudy <Dot /> Sun expected around {fmtTime(CLOUDS_CLEAR_AT)}
      </>
    );
  } else if (offset > 0) {
    title = `Sunny at ${fmtTime(time)}`;
    const h = Math.round(offset / 60);
    sub = (
      <>
        Today, in {offset % 60 === 0 ? `${h} hour${h > 1 ? "s" : ""}` : `${offset} min`} <Dot /> {sunnyCount} sunny, {shadedCount} shaded
      </>
    );
  }

  const next = nextSun(all.map((r) => r.place), time, weather);

  return (
    <aside className="flex h-full min-h-0 flex-col">
      <div className="space-y-4 px-5 pt-5 pb-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <h1 className="font-display text-[30px] leading-tight">{title}</h1>
            <p className="mt-0.5 text-[13px] text-muted">{sub}</p>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {isDefault && !noSunAtAll && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <SunCard time={time} offset={offset} />
            </motion.div>
          )}
        </AnimatePresence>

        <Chips options={FILTERS} value={filter} onChange={setFilter} layoutId="filter-pill" />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-28">
        <LayoutGroup>
          <motion.ul layout className="flex flex-col gap-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map(({ place, status }, i) => (
                <motion.li
                  key={place.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 8) * 0.03 } }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  id={`row-${place.id}`}
                >
                  <PlaceCard
                    place={place}
                    status={status}
                    selected={selectedId === place.id}
                    onClick={() => select(selectedId === place.id ? null : place.id)}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>

        <AnimatePresence>
          {visible.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-line bg-card px-6 py-7 text-center"
            >
              <motion.span
                className="mx-auto grid size-14 place-items-center rounded-full bg-card-2 text-muted"
                animate={{ x: [0, 4, 0, -4, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              >
                <Cloud className="size-6" />
              </motion.span>
              <h3 className="mt-4 text-lg font-semibold">
                No {filter === "sunny" ? "sunny " : ""}terraces here {offset === 0 ? "right now" : `at ${fmtTime(time)}`}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {filter === "sunny" ? (
                  <>
                    The {all.length} terraces in {area.name} are in the shade.{" "}
                    {next ? `The next sun arrives at ${fmtTime(next.at)} at ${next.place.name}.` : "No more sun is expected today."}
                  </>
                ) : (
                  "Try another filter or search a different area."
                )}
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                {next && next.at - NOW <= MAX_AHEAD && (
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => setOffset(Math.min(MAX_AHEAD, Math.ceil((next.at - NOW) / 10) * 10))}
                  >
                    Check the sun later
                  </Button>
                )}
                <Button size="lg" variant="ghost" className="w-full" onClick={() => setFilter("all")}>
                  Show {filter === "sunny" ? "shaded" : "all"} terraces
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  );
}

function Dot() {
  return <span className="mx-1.5 text-subtle">•</span>;
}

export function SidebarSkeleton() {
  return (
    <div className="space-y-4 px-5 pt-5">
      <div className="skeleton h-6 w-56 rounded-lg" />
      <div className="skeleton h-3.5 w-40 rounded" />
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="skeleton h-[86px] rounded-2xl" style={{ animationDelay: `${i * 0.08}s` }} />
      ))}
    </div>
  );
}
