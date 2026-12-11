"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, MapPin, Search, X } from "lucide-react";
import { AREAS, DEFAULT_AREA, NOW, PLACES, kindLabel } from "@/lib/data";
import { sunStatus } from "@/lib/sun";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/cn";

type Item =
  | { type: "area"; id: string; title: string; sub: string }
  | { type: "place"; id: string; title: string; sub: string; sunny: boolean };

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const query = useApp((s) => s.searchQuery);
  const setQuery = useApp((s) => s.setSearchQuery);
  const setArea = useApp((s) => s.setArea);
  const select = useApp((s) => s.select);
  const weather = useApp((s) => s.weather);
  const defaultArea = useApp((s) => s.settings.defaultArea);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // "/" focuses search from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const items = useMemo<Item[]>(() => {
    const q = norm(query.trim());
    const areas = AREAS.filter((a) => !q || norm(a.name).includes(q))
      .slice(0, q ? 4 : 3)
      .map<Item>((a) => ({ type: "area", id: a.id, title: a.name, sub: `${a.city} • ${a.terraces} terraces` }));
    const places = q
      ? PLACES.filter((p) => norm(p.name).includes(q) || norm(p.street).includes(q))
          .slice(0, 5)
          .map<Item>((p) => ({
            type: "place",
            id: p.id,
            title: p.name,
            sub: `${kindLabel(p.kind)} • ${p.street}`,
            sunny: sunStatus(p, NOW, weather).sunny,
          }))
      : [];
    return [...areas, ...places];
  }, [query, weather]);

  function choose(item: Item) {
    if (item.type === "area") {
      setArea(item.id);
      setQuery(item.id === DEFAULT_AREA ? "" : item.title);
    } else {
      const place = PLACES.find((p) => p.id === item.id)!;
      setArea(place.area === "anderlecht" ? "anderlecht" : DEFAULT_AREA);
      setQuery("");
      // select after area change resets selection
      setTimeout(() => select(place.id), 0);
    }
    setOpen(false);
    inputRef.current?.blur();
    if (pathname !== "/explore") router.push("/explore");
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && items[active]) {
      e.preventDefault();
      choose(items[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  const firstPlace = items.findIndex((i) => i.type === "place");

  return (
    <div className="relative w-full max-w-[460px]">
      <div
        className={cn(
          "flex h-10 items-center gap-2.5 rounded-xl border bg-card/80 px-3.5 transition-[border-color,box-shadow,background] duration-200",
          open ? "border-sun/70 bg-card shadow-[0_0_0_4px_rgb(255_210_31/0.08)]" : "border-line hover:border-line-2",
        )}
      >
        <Search className={cn("size-[18px] shrink-0 transition-colors", open ? "text-sun" : "text-muted")} />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          placeholder="Search a place, street or area"
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-muted"
          aria-label="Search"
        />
        {query ? (
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery("");
              setArea(defaultArea);
            }}
            className="grid size-6 cursor-pointer place-items-center rounded-md text-muted hover:bg-white/5 hover:text-fg"
            aria-label="Clear search"
          >
            <X className="size-4" />
          </button>
        ) : (
          <kbd className="hidden h-6 min-w-6 place-items-center rounded-md border border-line-2 px-1.5 font-sans text-xs text-muted sm:grid">/</kbd>
        )}
      </div>

      <AnimatePresence>
        {open && items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="glass absolute top-12 right-0 left-0 z-50 overflow-hidden rounded-2xl border border-line-2 p-1.5 shadow-[var(--shadow-pop)]"
          >
            <p className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[0.12em] text-subtle uppercase">Areas</p>
            {items.map((item, i) => (
              <div key={item.type + item.id}>
                {i === firstPlace && (
                  <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-[0.12em] text-subtle uppercase">Terraces</p>
                )}
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(item)}
                  className="relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left"
                >
                  {active === i && (
                    <motion.span layoutId="search-active" className="absolute inset-0 rounded-xl bg-white/[0.06]" transition={{ duration: 0.15 }} />
                  )}
                  {item.type === "area" ? (
                    <MapPin className={cn("relative size-5 shrink-0", active === i ? "text-sun" : "text-muted")} />
                  ) : (
                    <img src={item.sunny ? "/assets/icon-sun.png" : "/assets/icon-cloud.png"} alt="" className="relative size-6 shrink-0" />
                  )}
                  <span className="relative min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-fg">{item.title}</span>
                    <span className="block truncate text-[13px] text-muted">{item.sub}</span>
                  </span>
                  {active === i && (
                    <span className="relative flex items-center gap-1 text-[13px] text-muted">
                      Enter <CornerDownLeft className="size-3.5" />
                    </span>
                  )}
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
