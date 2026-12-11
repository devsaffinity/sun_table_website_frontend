"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Kind } from "@/lib/data";
import { cn } from "@/lib/cn";

/** Marker artwork is exported at 3x; these are the 1x display sizes. */
const SIZE = {
  sunny: { base: 80, selected: 92 },
  shaded: { base: 56, selected: 68 },
};

export function markerSrc(sunny: boolean, kind: Kind, selected: boolean) {
  return `/assets/markers/${sunny ? "sunny" : "shaded"}-${kind}${selected ? "-selected" : ""}.png`;
}

export function MarkerGlyph({
  sunny,
  kind,
  selected = false,
  glow = true,
  glowDelay = 0,
}: {
  sunny: boolean;
  kind: Kind;
  selected?: boolean;
  glow?: boolean;
  glowDelay?: number;
}) {
  const size = SIZE[sunny ? "sunny" : "shaded"][selected ? "selected" : "base"];
  return (
    <span className="relative block size-0">
      {/* soft sun pool on the map */}
      <AnimatePresence>
        {sunny && glow && (
          <motion.span
            key="glow"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="pointer-events-none absolute top-0 left-0 block"
          >
            <span
              className="absolute top-0 left-0 block size-[220px] animate-breathe rounded-full"
              style={{
                background: "radial-gradient(circle, rgb(255 205 30 / 0.26) 0%, rgb(255 190 0 / 0.1) 38%, transparent 68%)",
                animationDelay: `${glowDelay}s`,
              }}
            />
          </motion.span>
        )}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        <motion.img
          key={`${sunny}-${kind}-${selected}`}
          src={markerSrc(sunny, kind, selected)}
          alt=""
          draggable={false}
          initial={{ opacity: 0, scale: 0.6, rotate: sunny ? -30 : 0 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.7 }}
          transition={{ type: "spring", stiffness: 420, damping: 22 }}
          className={cn("absolute max-w-none select-none")}
          style={{ width: size, height: size, left: -size / 2, top: -size / 2 }}
        />
      </AnimatePresence>
    </span>
  );
}
