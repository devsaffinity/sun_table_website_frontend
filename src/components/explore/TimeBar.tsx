"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cloud, Sun, Sunrise, Sunset } from "lucide-react";
import { CLOUDS_CLEAR_AT, MAX_AHEAD, NOW, SUNRISE, SUNSET, fmtTime } from "@/lib/data";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/cn";

const PRESETS = [
  { label: "Now", offset: 0 },
  { label: "+1h", offset: 60 },
  { label: "+2h", offset: 120 },
  { label: "+3h", offset: 180 },
];

const pct = (m: number) => ((m - SUNRISE) / (SUNSET - SUNRISE)) * 100;

export function TimeBar() {
  const offset = useApp((s) => s.offset);
  const setOffset = useApp((s) => s.setOffset);
  const weather = useApp((s) => s.weather);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const time = NOW + offset;
  const cloudy = weather === "cloudy" && time < CLOUDS_CLEAR_AT;

  function fromPointer(clientX: number) {
    const r = trackRef.current!.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const minute = SUNRISE + ratio * (SUNSET - SUNRISE);
    const off = Math.round((minute - NOW) / 10) * 10;
    setOffset(Math.min(MAX_AHEAD, Math.max(0, off)));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 26 }}
      className="glass w-[min(560px,calc(100vw-32px))] rounded-2xl border border-line-2 px-4 pt-3.5 pb-3.5 shadow sm:px-5 sm:pt-4 sm:pb-4-[var(--shadow-pop)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
        <div className="flex items-center gap-2.5 text-[15px] font-semibold">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={cloudy ? "c" : "s"}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1, rotate: cloudy ? 0 : 360 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.5 }}
              className="flex"
            >
              {cloudy ? <Cloud className="size-[18px] text-muted" /> : <Sun className="size-[18px] text-sun" strokeWidth={2.5} />}
            </motion.span>
          </AnimatePresence>
          <span>{offset === 0 ? "Now" : "Today"}</span>
          <span className="text-subtle">•</span>
          <span className="tabular-nums">{fmtTime(time)}</span>
          {cloudy && (
            <>
              <span className="text-subtle">•</span>
              <span>Cloudy</span>
            </>
          )}
        </div>
        <div className="flex gap-1.5">
          {PRESETS.map((p) => {
            const active = p.offset === offset;
            return (
              <button
                key={p.label}
                onClick={() => setOffset(p.offset)}
                className={cn(
                  "relative h-8 cursor-pointer rounded-full border px-2.5 text-sm sm:px-3 font-semibold transition-colors",
                  active ? "border-transparent text-sun-ink" : "border-line-2 text-fg/85 hover:border-muted hover:text-fg",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="time-pill"
                    className="absolute inset-0 rounded-full bg-sun shadow-[0_4px_16px_-6px_rgb(255_200_0/0.9)]"
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  />
                )}
                <span className="relative">{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 text-[13px] text-muted">
        <Sunrise className="size-4 shrink-0" />
        <span className="tabular-nums">{fmtTime(SUNRISE)}</span>
        <div
          ref={trackRef}
          className="relative h-6 flex-1 cursor-pointer touch-none"
          onPointerDown={(e) => {
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            setDragging(true);
            fromPointer(e.clientX);
          }}
          onPointerMove={(e) => dragging && fromPointer(e.clientX)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          role="slider"
          aria-label="Time of day"
          aria-valuemin={NOW}
          aria-valuemax={NOW + MAX_AHEAD}
          aria-valuenow={time}
          aria-valuetext={fmtTime(time)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setOffset(Math.min(MAX_AHEAD, offset + 10));
            if (e.key === "ArrowLeft") setOffset(Math.max(0, offset - 10));
          }}
        >
          <div className="absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-white/10" />
          {/* plannable window */}
          <div
            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/[0.08] ring-1 ring-white/10"
            style={{ left: `${pct(NOW)}%`, width: `${pct(NOW + MAX_AHEAD) - pct(NOW)}%` }}
          />
          <motion.div
            className={cn("absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full", cloudy ? "bg-[#8d8a83]" : "bg-sun")}
            animate={{ width: `${pct(time)}%` }}
            transition={dragging ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }}
          />
          <AnimatePresence>
            {offset > 0 && (
              <motion.span
                initial={{ opacity: 0, scaleY: 0 }}
                animate={{ opacity: 1, scaleY: 1 }}
                exit={{ opacity: 0, scaleY: 0 }}
                className="absolute top-1/2 h-3.5 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80"
                style={{ left: `${pct(NOW)}%` }}
              />
            )}
          </AnimatePresence>
          <motion.span
            className="absolute top-1/2 block size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-sun bg-white shadow-[0_0_0_6px_rgb(255_210_31/0.16),0_4px_10px_rgb(0_0_0/0.4)]"
            animate={{ left: `${pct(time)}%`, scale: dragging ? 1.2 : 1 }}
            transition={dragging ? { left: { duration: 0 } } : { type: "spring", stiffness: 260, damping: 30 }}
          />
        </div>
        <span className="tabular-nums">{fmtTime(SUNSET)}</span>
        <Sunset className="size-4 shrink-0" />
      </div>
    </motion.div>
  );
}
