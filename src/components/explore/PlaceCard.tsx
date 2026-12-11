"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Cloud, Sun } from "lucide-react";
import { Place, fmtDistance, kindLabel } from "@/lib/data";
import type { SunStatus } from "@/lib/sun";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/cn";

export function StatusIcon({ sunny, size = 44 }: { sunny: boolean; size?: number }) {
  return (
    <span className="relative block shrink-0" style={{ width: size, height: size }}>
      <AnimatePresence initial={false}>
        <motion.img
          key={sunny ? "sun" : "cloud"}
          src={sunny ? "/assets/icon-sun.png" : "/assets/icon-cloud.png"}
          alt={sunny ? "Sunny" : "Shaded"}
          initial={{ opacity: 0, scale: 0.5, rotate: sunny ? -60 : 0 }}
          animate={{ opacity: 1, scale: sunny ? 1 : 0.9, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ type: "spring", stiffness: 360, damping: 22 }}
          className={cn("absolute max-w-none", sunny ? "-inset-[30%] size-[160%]" : "inset-0 size-full")}
        />
      </AnimatePresence>
    </span>
  );
}

export function PlaceCard({
  place,
  status,
  selected,
  onClick,
  action,
  className,
}: {
  place: Place;
  status: SunStatus;
  selected?: boolean;
  onClick?: () => void;
  action?: React.ReactNode;
  className?: string;
}) {
  const units = useApp((s) => s.settings.units);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick?.()}
      className={cn(
        "group relative flex w-full cursor-pointer items-start gap-3.5 rounded-2xl border p-3.5 pr-4 text-left transition-[border-color,background,box-shadow] duration-200 outline-none focus-visible:border-sun/60",
        selected
          ? "border-sun bg-[linear-gradient(180deg,#2a2412,#1d1b16)] shadow-[0_0_0_4px_rgb(255_210_31/0.07)]"
          : "border-line bg-card hover:border-line-2 hover:bg-[#1f1e1b]",
        className,
      )}
    >
      <StatusIcon sunny={status.sunny} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-[16px] font-semibold text-fg">{place.name}</p>
          <span className="shrink-0 text-sm text-muted">{fmtDistance(place.distance, units)}</span>
        </div>
        <p className="mt-0.5 truncate text-sm text-muted">
          {kindLabel(place.kind)} <span className="mx-1 text-subtle">•</span> {place.street}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={status.label}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className={cn("mt-1 flex items-center gap-1.5 text-sm font-semibold", status.sunny ? "text-sun" : "text-fg/80")}
          >
            {status.sunny ? <Sun className="size-4" strokeWidth={2.5} /> : <Cloud className="size-4" strokeWidth={2.2} />}
            {status.label}
          </motion.p>
        </AnimatePresence>
      </div>
      {action}
    </div>
  );
}
