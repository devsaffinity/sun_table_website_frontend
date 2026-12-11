"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Cloud, CloudSun, Footprints, Heart, MapPin, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import {
  CLEAR_SKIES_UNTIL,
  CLOUDS_CLEAR_AT,
  NOW,
  SUNRISE,
  SUNSET,
  fmtDistance,
  fmtDuration,
  fmtTime,
  kindLabel,
  placeById,
  walkMinutes,
} from "@/lib/data";
import { sunStatus } from "@/lib/sun";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/cn";

const pct = (m: number) => ((m - SUNRISE) / (SUNSET - SUNRISE)) * 100;

export function PlaceDetails() {
  const selectedId = useApp((s) => s.selectedId);
  const place = placeById(selectedId);
  return <AnimatePresence>{place && <Panel key="panel" id={place.id} />}</AnimatePresence>;
}

function Panel({ id }: { id: string }) {
  const selectedId = useApp((s) => s.selectedId);
  const place = placeById(selectedId ?? id)!;
  const select = useApp((s) => s.select);
  const offset = useApp((s) => s.offset);
  const weather = useApp((s) => s.weather);
  const units = useApp((s) => s.settings.units);
  const saved = useApp((s) => s.favorites.includes(place.id));
  const toggleFavorite = useApp((s) => s.toggleFavorite);
  const user = useApp((s) => s.user);

  const time = NOW + offset;
  const status = sunStatus(place, time, weather);
  const w = status.window;
  const when = offset === 0 ? "now" : `at ${fmtTime(time)}`;

  return (
    <motion.aside
      initial={{ opacity: 0, x: 40, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.98 }}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
      className="glass absolute top-4 right-4 bottom-4 z-30 flex w-[calc(100%-32px)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-line-2 shadow-[var(--shadow-pop)] sm:bottom-auto"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={place.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="overflow-y-auto p-6"
        >
          <div className="flex items-start justify-between">
            <p className="pt-2 text-[12px] font-semibold tracking-[0.14em] text-muted uppercase">
              {kindLabel(place.kind)} <span className="mx-1 text-subtle">•</span> Terrace
            </p>
            <motion.button
              whileHover={{ rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => select(null)}
              className="grid size-8 cursor-pointer place-items-center rounded-full bg-card-2 text-fg/80 hover:text-fg"
              aria-label="Close"
            >
              <X className="size-4" />
            </motion.button>
          </div>

          <h2 className="font-display mt-3 text-[38px] leading-[1.05]">{place.name}</h2>
          <p className="mt-2 flex items-center gap-2 text-[15px] text-muted">
            <MapPin className="size-4" /> {place.street}, {place.postcode}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-semibold",
                status.sunny ? "bg-sun/12 text-sun" : "bg-card-2 text-fg/85",
              )}
            >
              {status.sunny ? <Sun className="size-4" strokeWidth={2.5} /> : <Cloud className="size-4" />}
              {status.sunny ? `Sunny ${when}` : `Shaded ${when}`}
            </span>
            <span className="flex h-8 items-center gap-1.5 rounded-full bg-card-2 px-3 text-sm font-semibold text-fg/85">
              <Footprints className="size-4" />
              {fmtDistance(place.distance, units)} <span className="text-subtle">•</span> {walkMinutes(place.distance)} min walk
            </span>
          </div>

          {/* sun hero block */}
          <div
            className={cn(
              "relative mt-5 overflow-hidden rounded-2xl border p-5",
              status.sunny ? "border-[#3d3416] bg-[linear-gradient(160deg,#2e2712_0%,#1f1d17_70%)]" : "border-line bg-card",
            )}
          >
            {status.sunny && <div className="pointer-events-none absolute -top-16 -left-10 size-48 rounded-full bg-sun/15 blur-3xl" />}
            <div className="relative">
              {status.sunny && w ? (
                <>
                  <p className="text-[15px] text-fg/85">Sunny until</p>
                  <BigTime value={fmtTime(w[1])} sunny />
                  <p className="mt-1 text-[15px] text-fg/80">{fmtDuration(w[1] - time)} of sun left today</p>
                </>
              ) : w && status.arrivesIn ? (
                <>
                  <p className="text-[15px] text-fg/85">Sun reaches the terrace at</p>
                  <BigTime value={fmtTime(w[0])} />
                  <p className="mt-1 text-[15px] text-fg/80">
                    In {fmtDuration(status.arrivesIn)}, then sunny until {fmtTime(w[1])}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[15px] text-fg/85">Sun on this terrace</p>
                  <BigTime value="Done for today" />
                  <p className="mt-1 text-[15px] text-fg/80">Back tomorrow morning</p>
                </>
              )}

              <div className="mt-5 flex items-center justify-between text-[13px] font-medium">
                <span className="text-fg/85">Sun on the terrace today</span>
                <span className="text-fg/85">
                  {offset === 0 ? "Now" : "At"} {fmtTime(time)}
                </span>
              </div>
              <div className="relative mt-3 h-1.5 rounded-full bg-white/10">
                {w && (
                  <motion.span
                    className="absolute inset-y-0 rounded-full bg-sun shadow-[0_0_12px_rgb(255_200_0/0.6)]"
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ delay: 0.15, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                    style={{ left: `${pct(w[0])}%`, width: `${pct(w[1]) - pct(w[0])}%`, originX: 0 }}
                  />
                )}
                <motion.span
                  className="absolute top-1/2 h-4 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_6px_rgb(255_255_255/0.6)]"
                  animate={{ left: `${pct(time)}%` }}
                />
              </div>
              <div className="relative mt-2.5 h-4 text-[12px] text-muted tabular-nums">
                {[SUNRISE, 12 * 60, 18 * 60, SUNSET].map((m, i, arr) => (
                  <span
                    key={m}
                    className="absolute"
                    style={{
                      left: `${pct(m)}%`,
                      transform: i === 0 ? "none" : i === arr.length - 1 ? "translateX(-100%)" : "translateX(-50%)",
                    }}
                  >
                    {fmtTime(m)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-4 flex items-center gap-2 text-sm text-fg/80">
            <CloudSun className="size-4 text-muted" />
            {weather === "sunny"
              ? `Clear skies expected until ${fmtTime(CLEAR_SKIES_UNTIL)}`
              : `Clouds clearing around ${fmtTime(CLOUDS_CLEAR_AT)}`}
          </p>

          <div className="mt-5 flex gap-2.5">
            <Button
              size="lg"
              className="flex-1"
              onClick={() =>
                window.open(
                  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place.name}, ${place.street}, ${place.postcode}`)}&travelmode=walking`,
                  "_blank",
                  "noopener",
                )
              }
            >
              Get directions
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={() => {
                toggleFavorite(place.id);
                toast(saved ? "Removed from favorites" : user ? "Saved to favorites" : "Saved in this browser");
              }}
              className={cn(saved && "border-sun/40 text-sun")}
            >
              <motion.span
                key={String(saved)}
                initial={{ scale: saved ? 0.4 : 1 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 12 }}
                className="flex"
              >
                <Heart className="size-[18px]" fill={saved ? "currentColor" : "none"} />
              </motion.span>
              {saved ? "Saved" : "Save"}
            </Button>
          </div>

          <p className="mt-5 text-[13px] leading-relaxed text-subtle">
            Sun times are estimates based on sun position, nearby buildings and live weather.
          </p>
        </motion.div>
      </AnimatePresence>
    </motion.aside>
  );
}

function BigTime({ value, sunny }: { value: string; sunny?: boolean }) {
  return (
    <motion.p
      key={value}
      initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      className={cn("font-display mt-1 text-[56px] leading-none tracking-tight", sunny ? "text-sun" : "text-fg")}
    >
      {value}
    </motion.p>
  );
}
