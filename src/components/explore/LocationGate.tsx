"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, Lock, MapPin, Search, Sun } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AREAS, DEFAULT_AREA } from "@/lib/data";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/cn";

type Step = "ask" | "fallback";

export function LocationGate() {
  const setLocation = useApp((s) => s.setLocation);
  const setArea = useApp((s) => s.setArea);
  const setQuery = useApp((s) => s.setSearchQuery);
  const [step, setStep] = useState<Step>("ask");
  const [waiting, setWaiting] = useState(false);

  function requestLocation() {
    if (!("geolocation" in navigator)) return setStep("fallback");
    setWaiting(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setArea(DEFAULT_AREA);
        setLocation("granted");
      },
      () => {
        setWaiting(false);
        setStep("fallback");
      },
      { timeout: 12000, maximumAge: 60000 },
    );
  }

  function pickArea(id: string, name: string) {
    setArea(id);
    setQuery(id === DEFAULT_AREA ? "" : name);
    setLocation("denied");
  }

  return (
    <motion.div
      className="absolute inset-0 z-50 grid place-items-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      <motion.div
        layout
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="glass w-full max-w-[520px] overflow-hidden rounded-[28px] border border-line-2 shadow-[var(--shadow-pop)]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {step === "ask" ? (
            <motion.div
              key="ask"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="px-8 pt-9 pb-7 text-center"
            >
              <SunBadge />
              <h2 className="font-display mt-6 text-[34px] leading-tight">See which terraces are in the sun</h2>
              <p className="mx-auto mt-3 max-w-[400px] text-[15px] leading-relaxed text-muted">
                SunTable uses your location to centre the map and show sunny terraces near you. Your browser will ask for permission next.
              </p>
              <div className="mt-7 flex flex-col gap-2.5">
                <Button size="lg" className="w-full" onClick={requestLocation} loading={waiting}>
                  Use my location
                </Button>
                <Button size="lg" variant="ghost" className="w-full" onClick={() => setStep("fallback")} disabled={waiting}>
                  Search an area instead
                </Button>
              </div>
              <AnimatePresence>
                {waiting && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 text-[13px] text-sun"
                  >
                    Check your browser&apos;s prompt to allow location…
                  </motion.p>
                )}
              </AnimatePresence>
              <p className="mx-auto mt-5 max-w-[340px] text-[13px] leading-relaxed text-subtle">
                Your location is only used while SunTable is open. It is never stored.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="fallback"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              className="p-8"
            >
              <AreaPicker onPick={pickArea} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function SunBadge() {
  return (
    <div className="relative mx-auto size-[72px]">
      <motion.span
        className="absolute inset-[-18px] rounded-full bg-sun/25 blur-xl"
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.05, 0.9] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        className="relative grid size-full place-items-center rounded-full bg-sun text-sun-ink shadow-[0_0_40px_rgb(255_200_0/0.5)]"
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
      >
        <Sun className="size-8 animate-spin-slow" strokeWidth={2} />
      </motion.span>
    </div>
  );
}

function AreaPicker({ onPick }: { onPick: (id: string, name: string) => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  const results = useMemo(() => {
    const n = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    return AREAS.filter((a) => n(a.name).includes(n(q.trim()))).slice(0, 5);
  }, [q]);

  return (
    <>
      <div className="flex items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-card-2 text-fg/80">
          <Lock className="size-5" />
        </span>
        <div>
          <h2 className="font-display text-[28px] leading-tight">Location is turned off</h2>
          <p className="text-[15px] text-muted">No problem. Pick an area to see its sunny terraces.</p>
        </div>
      </div>

      <div className="mt-6 flex h-12 items-center gap-3 rounded-xl border-2 border-sun bg-card-2/60 px-4 shadow-[0_0_0_4px_rgb(255_210_31/0.1)]">
        <Search className="size-5 text-sun" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setActive((a) => Math.min(results.length - 1, a + 1));
            if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
            if (e.key === "Enter" && results[active]) onPick(results[active].id, results[active].name);
          }}
          placeholder="Search an area, e.g. Grand-Place"
          className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-subtle"
        />
      </div>

      <motion.div layout className="mt-4 overflow-hidden rounded-xl border border-line bg-card/70">
        {results.length === 0 && <p className="px-4 py-5 text-center text-sm text-muted">No areas match “{q}”.</p>}
        {results.map((a, i) => (
          <motion.button
            key={a.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0, transition: { delay: i * 0.03 } }}
            onMouseEnter={() => setActive(i)}
            onClick={() => onPick(a.id, a.name)}
            className="relative flex w-full cursor-pointer items-center gap-3.5 px-4 py-3 text-left"
          >
            {active === i && <motion.span layoutId="area-active" className="absolute inset-0 bg-white/[0.06]" transition={{ duration: 0.15 }} />}
            <MapPin className={cn("relative size-5", active === i ? "text-sun" : "text-muted")} />
            <span className="relative flex-1">
              <span className="block text-[15px] font-semibold">{a.name}</span>
              <span className="block text-[13px] text-muted">
                {a.city} <span className="mx-1 text-subtle">•</span> {a.terraces} terraces
              </span>
            </span>
            {active === i && (
              <span className="relative flex items-center gap-1 text-[13px] text-muted">
                Enter <CornerDownLeft className="size-3.5" />
              </span>
            )}
          </motion.button>
        ))}
      </motion.div>

      <p className="mt-5 text-[13px] leading-relaxed text-subtle">
        To use your location later, click the lock icon in your browser&apos;s address bar and allow Location.
      </p>
    </>
  );
}
