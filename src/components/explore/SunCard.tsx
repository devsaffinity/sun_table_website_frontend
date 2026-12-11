"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";
import { SUNRISE, SUNSET, fmtDuration, fmtTime } from "@/lib/data";

// Arc geometry: a half-ellipse rising from bottom-left
const W = 120;
const H = 66;
const R = 52;
const CX = 62;
const CY = 62;

function point(p: number) {
  const a = Math.PI * (1 - p);
  return { x: CX + R * Math.cos(a), y: CY - R * Math.sin(a) };
}

export function SunCard({ time, offset }: { time: number; offset: number }) {
  const p = Math.min(1, Math.max(0, (time - SUNRISE) / (SUNSET - SUNRISE)));
  const progress = useMotionValue(p);

  useEffect(() => {
    const c = animate(progress, p, { type: "spring", stiffness: 120, damping: 20 });
    return c.stop;
  }, [p, progress]);

  const cx = useTransform(progress, (v) => point(v).x);
  const cy = useTransform(progress, (v) => point(v).y);
  const arc = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;
  const left = Math.max(0, SUNSET - time);
  const hours = Math.round(left / 60);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#3a3218] bg-[linear-gradient(135deg,#2b2512_0%,#1e1c16_60%,#1b1a17_100%)] px-4 py-3.5">
      <div className="pointer-events-none absolute -top-10 -left-10 size-40 rounded-full bg-sun/10 blur-2xl" />
      <div className="relative flex items-center gap-4">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="shrink-0 overflow-visible">
          <path d={arc} fill="none" stroke="rgb(255 255 255 / 0.22)" strokeWidth={1.5} strokeDasharray="3 4" />
          <motion.path
            d={arc}
            fill="none"
            stroke="#ffd21f"
            strokeWidth={2.5}
            strokeLinecap="round"
            style={{ pathLength: progress }}
          />
          <line x1={0} y1={CY + 0.5} x2={W} y2={CY + 0.5} stroke="rgb(255 255 255 / 0.1)" />
          <motion.circle cx={cx} cy={cy} r={11} fill="rgb(255 210 31 / 0.18)" />
          <motion.circle cx={cx} cy={cy} r={6.5} fill="#ffd21f" stroke="#fff3b0" strokeWidth={1.5} />
        </svg>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-fg/80 uppercase">
            {offset === 0 ? "Sun now" : "Sun at"} <span className="mx-0.5 text-subtle">•</span> {fmtTime(time)}
          </p>
          <motion.p
            key={hours}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display mt-0.5 text-[28px] leading-none text-fg"
            title={fmtDuration(left)}
          >
            {left > 0 ? `${hours} h of sun left` : "Sun has set"}
          </motion.p>
          <p className="mt-1.5 text-[13px] text-muted">Sunset {fmtTime(SUNSET)}</p>
        </div>
      </div>
    </div>
  );
}
