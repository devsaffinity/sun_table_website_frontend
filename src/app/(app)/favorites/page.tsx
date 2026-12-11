"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellRing, Heart } from "lucide-react";
import { PlaceCard } from "@/components/explore/PlaceCard";
import { Button } from "@/components/ui/Button";
import { Chips } from "@/components/ui/Controls";
import { toast } from "@/components/ui/Toast";
import { DEFAULT_AREA, NOW, placeById } from "@/lib/data";
import { sunStatus } from "@/lib/sun";
import { useApp } from "@/lib/store";
import { requestAlerts } from "@/lib/alerts";

export default function FavoritesPage() {
  const router = useRouter();
  const hydrated = useApp((s) => s.hydrated);
  const favorites = useApp((s) => s.favorites);
  const weather = useApp((s) => s.weather);
  const toggleFavorite = useApp((s) => s.toggleFavorite);
  const alerts = useApp((s) => s.settings.sunAlerts);
  const updateSettings = useApp((s) => s.updateSettings);
  const setArea = useApp((s) => s.setArea);
  const select = useApp((s) => s.select);
  const setOffset = useApp((s) => s.setOffset);
  const [filter, setFilter] = useState<"all" | "sunny">("all");

  const rows = favorites
    .map((id) => placeById(id))
    .filter((p) => !!p)
    .map((p) => ({ place: p, status: sunStatus(p, NOW, weather) }))
    .filter((r) => filter === "all" || r.status.sunny);

  function open(id: string) {
    const p = placeById(id)!;
    setArea(p.area === "anderlecht" ? "anderlecht" : DEFAULT_AREA);
    setOffset(0);
    setTimeout(() => select(id), 0);
    router.push("/explore");
  }

  async function enableAlerts() {
    if (alerts) {
      updateSettings({ sunAlerts: false });
      return toast("Sun alerts turned off");
    }
    const ok = await requestAlerts();
    updateSettings({ sunAlerts: ok });
    toast(ok ? "We'll ping you when the sun arrives" : "Notifications are blocked in this browser");
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1120px] px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-[48px] leading-none">Favorites</h1>
          <p className="mt-3 text-[15px] text-muted">
            {favorites.length} saved terrace{favorites.length === 1 ? "" : "s"} <span className="mx-1.5 text-subtle">•</span> Live sun status, updated just now
          </p>
        </motion.div>

        <div className="mt-6">
          <Chips
            options={[
              { value: "all", label: "All" },
              { value: "sunny", label: "Sunny now" },
            ]}
            value={filter}
            onChange={setFilter}
            layoutId="fav-filter"
          />
        </div>

        {hydrated && (
          <motion.div layout className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {rows.map(({ place, status }, i) => (
                <motion.div
                  key={place.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: i * 0.05 } }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                >
                  <PlaceCard
                    place={place}
                    status={status}
                    onClick={() => open(place.id)}
                    action={
                      <motion.button
                        whileTap={{ scale: 0.8 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(place.id);
                          toast(`Removed ${place.name}`);
                        }}
                        className="absolute right-3 bottom-3 grid size-8 cursor-pointer place-items-center rounded-full text-sun opacity-0 transition group-hover:opacity-100 hover:bg-white/5 focus-visible:opacity-100"
                        aria-label={`Remove ${place.name} from favorites`}
                      >
                        <Heart className="size-4" fill="currentColor" />
                      </motion.button>
                    }
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        <AnimatePresence>
          {hydrated && rows.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 rounded-2xl border border-dashed border-line-2 px-6 py-12 text-center"
            >
              <Heart className="mx-auto size-8 text-subtle" />
              <p className="mt-4 text-lg font-semibold">{filter === "sunny" ? "None of your favorites are sunny right now" : "No favorites yet"}</p>
              <p className="mt-1.5 text-sm text-muted">Tap Save on any terrace to keep it here.</p>
              <Button className="mt-5" onClick={() => router.push("/explore")}>
                Explore terraces
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.25 } }}
          className="mt-6 flex flex-col gap-4 rounded-2xl border border-line bg-card p-5 sm:flex-row sm:items-center"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#2b2410] text-sun">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={String(alerts)}
                initial={{ rotate: -30, scale: 0.6 }}
                animate={{ rotate: alerts ? [0, -18, 14, -8, 0] : 0, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="flex"
              >
                {alerts ? <BellRing className="size-5" /> : <Bell className="size-5" />}
              </motion.span>
            </AnimatePresence>
          </span>
          <div className="flex-1">
            <p className="font-semibold">Sun alerts {alerts && <span className="ml-1.5 rounded-full bg-leaf/15 px-2 py-0.5 text-xs font-semibold text-leaf">On</span>}</p>
            <p className="mt-0.5 text-sm text-muted">Get a browser notification when one of your saved terraces gets sun.</p>
          </div>
          <Button variant="ghost" onClick={enableAlerts}>
            {alerts ? "Turn off alerts" : "Turn on alerts"}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
