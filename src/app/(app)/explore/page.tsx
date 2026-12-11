"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LocationGate } from "@/components/explore/LocationGate";
import { MapView } from "@/components/explore/MapView";
import { PlaceDetails } from "@/components/explore/PlaceDetails";
import { Sidebar, SidebarSkeleton } from "@/components/explore/Sidebar";
import { TimeBar } from "@/components/explore/TimeBar";
import { useApp } from "@/lib/store";

export default function ExplorePage() {
  const hydrated = useApp((s) => s.hydrated);
  const location = useApp((s) => s.location);
  const selectedId = useApp((s) => s.selectedId);
  const ready = hydrated && location !== "unknown";

  return (
    <div className="relative flex h-full flex-col-reverse md:grid md:grid-cols-[400px_1fr]">
      <div className="relative min-h-0 flex-1 border-r border-line bg-panel md:h-full">
        <AnimatePresence mode="wait">
          {ready ? (
            <motion.div key="list" className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
              <Sidebar />
            </motion.div>
          ) : (
            <motion.div key="skeleton" exit={{ opacity: 0 }}>
              <SidebarSkeleton />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative h-[52vh] shrink-0 md:h-full">
        <MapView ready={ready} panelOpen={!!selectedId} />
        {ready && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4 md:bottom-6">
            <div className="pointer-events-auto">
              <TimeBar />
            </div>
          </div>
        )}
        <PlaceDetails />
      </div>

      <AnimatePresence>{hydrated && location === "unknown" && <LocationGate />}</AnimatePresence>
    </div>
  );
}
