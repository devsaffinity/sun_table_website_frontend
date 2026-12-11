"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { Clock3, CloudRain, CloudSun, Layers, Minus, Navigation, Plus } from "lucide-react";
import { CLOUDS_CLEAR_AT, fmtTime, type Place } from "@/lib/data";
import type { SunStatus } from "@/lib/sun";
import { useApp } from "@/lib/store";
import { useSunData } from "@/lib/useSun";
import { cn } from "@/lib/cn";
import { MarkerGlyph } from "@/components/map/Marker";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";

const AR = 4160 / 3344;
const USER = { x: 45.8, y: 45.2 };
const MIN_Z = 1;
const MAX_Z = 2.4;
export const PANEL_W = 420;

export function MapView({ ready, panelOpen }: { ready: boolean; panelOpen: boolean }) {
  const { all, time, offset, weather, area } = useSunData();
  const selectedId = useApp((s) => s.selectedId);
  const select = useApp((s) => s.select);
  const location = useApp((s) => s.location);
  const mapStyle = useApp((s) => s.settings.mapStyle);
  const updateSettings = useApp((s) => s.updateSettings);
  const setWeather = useApp((s) => s.setWeather);
  const setOffset = useApp((s) => s.setOffset);

  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const z = useMotionValue(1);
  const [zoom, setZoom] = useState(1);
  const inv = useTransform(z, (v) => 1 / v);
  const dragging = useRef(false);

  const worldW = Math.max(box.w, box.h * AR);
  const worldH = worldW / AR;

  const clamp = useCallback(
    (nx: number, ny: number, nz: number) => ({
      x: Math.min(0, Math.max(box.w - worldW * nz, nx)),
      y: Math.min(0, Math.max(box.h - worldH * nz, ny)),
    }),
    [box.w, box.h, worldW, worldH],
  );

  const moveTo = useCallback(
    (nx: number, ny: number, nz: number) => {
      const c = clamp(nx, ny, nz);
      const spring = { type: "spring", stiffness: 170, damping: 26 } as const;
      animate(x, c.x, spring);
      animate(y, c.y, spring);
      animate(z, nz, { ...spring, onComplete: () => setZoom(nz) });
    },
    [clamp, x, y, z],
  );

  /** Pan so a map point (in %) sits in the centre of the visible area. */
  const panTo = useCallback(
    (px: number, py: number, nz = z.get()) => {
      const visibleW = panelOpen && box.w > 900 ? box.w - PANEL_W : box.w;
      moveTo(visibleW / 2 - (px / 100) * worldW * nz, box.h / 2 - (py / 100) * worldH * nz, nz);
    },
    [box.w, box.h, worldW, worldH, moveTo, panelOpen, z],
  );

  const zoomAround = useCallback(
    (nz: number, cx = box.w / 2, cy = box.h / 2) => {
      nz = Math.min(MAX_Z, Math.max(MIN_Z, nz));
      const cz = z.get();
      moveTo(cx - ((cx - x.get()) / cz) * nz, cy - ((cy - y.get()) / cz) * nz, nz);
    },
    [box.w, box.h, moveTo, x, y, z],
  );

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // keep the map centred when the viewport is first measured / resized
  useEffect(() => {
    if (!box.w) return;
    const c = clamp((box.w - worldW * z.get()) / 2, (box.h - worldH * z.get()) / 2, z.get());
    x.set(c.x);
    y.set(c.y);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box.w, box.h]);

  // wheel to zoom around the cursor
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAround(z.get() * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAround, z]);

  // follow selection and area changes
  useEffect(() => {
    const p = all.find((r) => r.place.id === selectedId)?.place;
    if (p) panTo(p.x, p.y, Math.max(z.get(), 1.25));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);
  useEffect(() => {
    if (box.w) panTo(area.focus.x, area.focus.y, area.id === "brussels-centre" ? 1 : 1.35);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area.id]);

  const cloudy = weather === "cloudy" && time < CLOUDS_CLEAR_AT;
  const showUser = location === "granted" && area.scope === "centre";
  const controlsRight = panelOpen && box.w > 900 ? PANEL_W + 16 : 16;

  return (
    <div ref={boxRef} className="relative h-full w-full touch-none overflow-hidden bg-[#1a1916] select-none">
      <motion.div
        drag
        dragConstraints={{ left: box.w - worldW * zoom, right: 0, top: box.h - worldH * zoom, bottom: 0 }}
        dragElastic={0.06}
        dragTransition={{ power: 0.25, timeConstant: 220 }}
        onDragStart={() => (dragging.current = true)}
        onDragEnd={() => setTimeout(() => (dragging.current = false), 60)}
        onClick={() => !dragging.current && select(null)}
        style={{ x, y, scale: z, width: worldW, height: worldH, originX: 0, originY: 0 }}
        className="absolute top-0 left-0 cursor-grab active:cursor-grabbing"
      >
        <img
          src="/assets/map.webp"
          alt="Map of Brussels"
          draggable={false}
          className={cn("absolute inset-0 size-full transition-[filter] duration-700", mapStyle === "light" && "map-light")}
        />

        {/* clouds drifting over the city */}
        <AnimatePresence>{cloudy && <CloudLayer />}</AnimatePresence>

        {showUser && ready && (
          <motion.div className="absolute z-10" style={{ left: `${USER.x}%`, top: `${USER.y}%`, scale: inv }}>
            <UserDot />
          </motion.div>
        )}

        {ready &&
          all.map(({ place, status }, i) => (
            <MapMarker
              key={place.id}
              place={place}
              status={status}
              index={i}
              selected={selectedId === place.id}
              inv={inv}
              onSelect={() => !dragging.current && select(selectedId === place.id ? null : place.id)}
            />
          ))}
      </motion.div>

      {/* dim while asking for location */}
      <AnimatePresence>
        {!ready && (
          <motion.div
            className="pointer-events-none absolute inset-0 bg-black/55"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        )}
      </AnimatePresence>

      {ready && (
        <>
          {/* weather + banners */}
          <div className="pointer-events-none absolute top-5 right-20 left-5 flex flex-wrap items-start gap-3">
            <motion.button
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                const next = weather === "sunny" ? "cloudy" : "sunny";
                setWeather(next);
                toast(next === "cloudy" ? "Previewing a cloudy afternoon" : "Back to sunny skies");
              }}
              title="Tap to preview the other weather"
              className="glass pointer-events-auto flex h-10 cursor-pointer items-center gap-2.5 rounded-full border border-line-2 px-4 text-[15px] shadow-[0_8px_24px_-12px_rgb(0_0_0/0.8)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={weather}
                  initial={{ opacity: 0, rotate: -40, scale: 0.6 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 40, scale: 0.6 }}
                  className="flex"
                >
                  {weather === "sunny" ? <CloudSun className="size-5 text-sun" /> : <CloudRain className="size-5 text-muted" />}
                </motion.span>
              </AnimatePresence>
              <span className="font-semibold">{weather === "sunny" ? "22° Mostly sunny" : "14° Cloudy, light rain"}</span>
              <span className="text-subtle">•</span>
              <span className="text-muted">Brussels</span>
            </motion.button>

            <AnimatePresence mode="popLayout">
              {offset > 0 && !(weather === "cloudy" && time < CLOUDS_CLEAR_AT) && (
                <motion.div
                  key="later"
                  initial={{ opacity: 0, y: -10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.96 }}
                  className="pointer-events-auto mx-auto flex h-12 items-center gap-3 rounded-full border-2 border-sun/80 bg-[#1d1a10]/90 pr-1.5 pl-4 backdrop-blur-md shadow-[0_0_30px_-8px_rgb(255_200_0/0.5)]"
                >
                  <Clock3 className="size-[18px] text-sun" />
                  <span className="text-[15px] font-semibold text-sun">Showing the sun at {fmtTime(time)} today</span>
                  <Button size="sm" className="h-8 rounded-full" onClick={() => setOffset(0)}>
                    Back to now
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {cloudy && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass absolute top-[76px] left-5 flex max-w-[566px] items-center gap-4 rounded-2xl border border-line-2 p-4 pr-5 shadow-[var(--shadow-pop)]"
                style={{ right: controlsRight + 56 }}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-card-2 text-muted">
                  <CloudSun className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">Clouds are blocking the sun {offset === 0 ? "right now" : `at ${fmtTime(time)}`}</p>
                  <p className="mt-0.5 text-sm leading-snug text-muted">
                    All terraces show as shaded until the sky clears. Sun expected back around {fmtTime(CLOUDS_CLEAR_AT)}.
                  </p>
                </div>
                <Button onClick={() => setOffset(120)}>Check +2h</Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* map controls */}
          <motion.div
            className="absolute top-5 flex flex-col gap-3"
            animate={{ right: controlsRight }}
            initial={false}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <div className="glass flex flex-col overflow-hidden rounded-xl border border-line-2">
              <CtrlBtn label="Zoom in" onClick={() => zoomAround(zoom * 1.35)} disabled={zoom >= MAX_Z}>
                <Plus className="size-5" />
              </CtrlBtn>
              <span className="h-px bg-line" />
              <CtrlBtn label="Zoom out" onClick={() => zoomAround(zoom / 1.35)} disabled={zoom <= MIN_Z}>
                <Minus className="size-5" />
              </CtrlBtn>
            </div>
            <div className="glass overflow-hidden rounded-xl border border-line-2">
              <CtrlBtn
                label="Centre on me"
                onClick={() => (showUser ? panTo(USER.x, USER.y, Math.max(zoom, 1.4)) : toast("Turn on location to centre on you"))}
              >
                <Navigation className="size-[18px] text-sky" />
              </CtrlBtn>
            </div>
            <div className="glass overflow-hidden rounded-xl border border-line-2">
              <CtrlBtn
                label="Map style"
                onClick={() => updateSettings({ mapStyle: mapStyle === "dark" ? "light" : "dark" })}
              >
                <Layers className="size-[18px]" />
              </CtrlBtn>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}

function CtrlBtn({ children, label, onClick, disabled }: { children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid size-11 cursor-pointer place-items-center text-fg transition hover:bg-white/[0.07] active:scale-95 disabled:cursor-default disabled:opacity-35"
    >
      {children}
    </button>
  );
}

function MapMarker({
  place,
  status,
  index,
  selected,
  inv,
  onSelect,
}: {
  place: Place;
  status: SunStatus;
  index: number;
  selected: boolean;
  inv: MotionValue<number>;
  onSelect: () => void;
}) {
  const [hover, setHover] = useState(false);
  return (
    <motion.div
      className={cn("absolute", selected || hover ? "z-30" : status.sunny ? "z-20" : "z-10")}
      style={{ left: `${place.x}%`, top: `${place.y}%`, scale: inv }}
    >
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15 + index * 0.045, type: "spring", stiffness: 380, damping: 18 }}
      >
        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          onPointerDownCapture={(e) => e.stopPropagation()}
          onHoverStart={() => setHover(true)}
          onHoverEnd={() => setHover(false)}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.92 }}
          animate={selected ? { y: [0, -6, 0] } : { y: 0 }}
          transition={selected ? { duration: 0.5, ease: "easeOut" } : undefined}
          className="relative block size-0 cursor-pointer"
          aria-label={`${place.name}, ${status.label}`}
        >
          <MarkerGlyph sunny={status.sunny} kind={place.kind} selected={selected} glowDelay={(index % 5) * 0.8} />
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {hover && !selected && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.14 }}
            className="glass pointer-events-none absolute bottom-8 left-0 -translate-x-1/2 rounded-xl border border-line-2 px-3 py-2 whitespace-nowrap shadow-[var(--shadow-pop)]"
          >
            <p className="text-sm font-semibold">{place.name}</p>
            <p className={cn("text-[12px] font-medium", status.sunny ? "text-sun" : "text-muted")}>{status.label}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function UserDot() {
  return (
    <div className="relative size-0">
      <motion.img
        src="/assets/user-halo.png"
        alt=""
        className="absolute -top-9 -left-9 size-[72px] max-w-none opacity-80"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        className="absolute -top-9 -left-9 size-[72px] rounded-full border border-sky/50"
        animate={{ scale: [0.5, 1.6], opacity: [0.7, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
      />
      <span className="absolute -top-[11px] -left-[11px] size-[22px] rounded-full border-[3px] border-white bg-sky shadow-[0_0_12px_rgb(59_139_255/0.8)]" />
    </div>
  );
}

function CloudLayer() {
  const blobs = [
    { x: 8, y: 20, s: 46, d: 38 },
    { x: 48, y: 8, s: 40, d: 46 },
    { x: 62, y: 52, s: 54, d: 42 },
    { x: 18, y: 62, s: 44, d: 50 },
    { x: 78, y: 18, s: 36, d: 34 },
  ];
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <div className="absolute inset-0 bg-[#0d0d0c]/35" />
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: `${b.s}%`,
            aspectRatio: "1.4",
            background: "radial-gradient(closest-side, rgb(120 118 112 / 0.32), rgb(90 88 84 / 0.12) 60%, transparent)",
            filter: "blur(18px)",
          }}
          animate={{ x: ["-6%", "8%", "-6%"], y: ["0%", "3%", "0%"] }}
          transition={{ duration: b.d, repeat: Infinity, ease: "easeInOut", delay: -i * 5 }}
        />
      ))}
    </motion.div>
  );
}

