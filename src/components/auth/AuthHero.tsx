"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock3, Cloud, Sun } from "lucide-react";
import { Logo } from "@/components/Brand";
import { MarkerGlyph, markerSrc } from "@/components/map/Marker";
import type { Kind } from "@/lib/data";

const MARKERS: { x: number; y: number; kind: Kind; sunny: boolean }[] = [
  { x: 21, y: 23, kind: "restaurant", sunny: true },
  { x: 65, y: 24, kind: "restaurant", sunny: true },
  { x: 42, y: 34.5, kind: "cafe", sunny: true },
  { x: 78, y: 48.5, kind: "cafe", sunny: true },
  { x: 31, y: 54, kind: "restaurant", sunny: false },
  { x: 53, y: 60, kind: "cafe", sunny: false },
];

const SPOTS = [
  { marker: 2, name: "Café des Minimes", until: "18:35", dist: "450 m" },
  { marker: 3, name: "Café Lumière", until: "19:10", dist: "300 m" },
  { marker: 0, name: "La Petite Terrasse", until: "16:40", dist: "350 m" },
  { marker: 1, name: "Royal Terrace", until: "19:40", dist: "900 m" },
];

const FEATURES = [
  { icon: Sun, label: "Live sun & shade" },
  { icon: Cloud, label: "Weather aware" },
  { icon: Clock3, label: "Plan up to 3 h ahead" },
];

export function AuthHero() {
  const [spot, setSpot] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSpot((s) => (s + 1) % SPOTS.length), 4200);
    return () => clearInterval(id);
  }, []);

  const current = SPOTS[spot];
  const m = MARKERS[current.marker];
  const flip = m.x > 60;

  return (
    <aside className="relative hidden h-full min-h-[640px] overflow-hidden lg:block">
      {/* slow drifting map */}
      <motion.div
        className="absolute -inset-[6%]"
        animate={{ x: ["0%", "-2.5%", "0%"], y: ["0%", "-1.5%", "0%"] }}
        transition={{ duration: 40, repeat: Infinity, ease: "easeInOut" }}
      >
        <img src="/assets/map.webp" alt="" className="size-full object-cover object-left-top opacity-70" draggable={false} />
      </motion.div>

      <div className="absolute inset-0">
        {MARKERS.map((mk, i) => {
          const active = i === current.marker;
          return (
            <motion.div
              key={i}
              className="absolute"
              style={{ left: `${mk.x}%`, top: `${mk.y}%` }}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: active ? 0 : 1, scale: 1 }}
              transition={{ delay: active ? 0 : 0.3 + i * 0.08, type: "spring", stiffness: 300, damping: 20 }}
            >
              <MarkerGlyph sunny={mk.sunny} kind={mk.kind} glowDelay={i * 0.7} />
            </motion.div>
          );
        })}

        {/* floating place card that hops between sunny terraces */}
        <AnimatePresence mode="wait">
          <motion.div
            key={spot}
            className="absolute z-10"
            style={{ left: `${m.x}%`, top: `${m.y}%` }}
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            <div
              className={`glass absolute top-0 flex -translate-y-1/2 items-center gap-3 rounded-2xl border border-line-2 py-2.5 pr-4 pl-2.5 whitespace-nowrap shadow-[var(--shadow-pop)] ${
                flip ? "right-[-26px] flex-row-reverse pr-2.5 pl-4" : "left-[-26px]"
              }`}
            >
              <motion.img
                src={markerSrc(true, m.kind, true)}
                alt=""
                className="-m-3 size-[68px] max-w-none"
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
              <div className={flip ? "text-right" : ""}>
                <p className="text-[15px] font-semibold text-fg">{current.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[13px] font-medium text-sun">
                  <Sun className="size-3.5" strokeWidth={2.5} />
                  Sunny until {current.until}
                  <span className="text-sun/70">•</span>
                  {current.dist}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* readability fades */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(18_18_17/0.9)_0%,rgb(18_18_17/0.4)_12%,transparent_26%,transparent_45%,rgb(18_18_17/0.92)_72%,#121211_100%)]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-bg to-transparent" />

      <div className="absolute top-8 left-10 z-20">
        <Logo href="/sign-in" />
      </div>

      <div className="absolute right-10 bottom-12 left-10 z-20">
        <h1 className="font-display text-[clamp(52px,5.4vw,76px)] leading-[0.95] tracking-[-0.02em]">
          {["Find", "your", "spot"].map((w, i) => (
            <motion.span
              key={w}
              className="mr-[0.22em] inline-block"
              initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {w}
            </motion.span>
          ))}
          <br />
          <motion.span
            className="inline-block bg-[linear-gradient(100deg,#ffd21f_0%,#ffe680_45%,#ffc400_60%,#ffd21f_100%)] bg-[length:200%_100%] bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)", backgroundPosition: ["100% 0%", "0% 0%"] }}
            transition={{
              opacity: { delay: 0.42, duration: 0.7 },
              y: { delay: 0.42, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] },
              filter: { delay: 0.42, duration: 0.7 },
              backgroundPosition: { delay: 1, duration: 2.2, ease: "easeInOut" },
            }}
          >
            in the sun.
          </motion.span>
        </h1>
        <motion.p
          className="mt-7 max-w-md text-[17px] leading-relaxed text-muted"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          Live sun and shade for 2,000+ terraces across Brussels. Know where the sun is before you leave home.
        </motion.p>
        <motion.ul
          className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg/85"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.75 } } }}
        >
          {FEATURES.map(({ icon: Icon, label }) => (
            <motion.li
              key={label}
              className="flex items-center gap-2"
              variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
            >
              <Icon className="size-4 text-sun" strokeWidth={2.2} />
              {label}
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </aside>
  );
}
