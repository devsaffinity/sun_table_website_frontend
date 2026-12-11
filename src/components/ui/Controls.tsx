"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer select-none items-center gap-3 text-sm text-fg/85">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "grid size-[18px] shrink-0 cursor-pointer place-items-center rounded-[5px] border transition-colors duration-200",
          checked ? "border-sun bg-sun" : "border-line-2 bg-card-2 hover:border-muted",
        )}
      >
        <motion.span initial={false} animate={{ scale: checked ? 1 : 0, opacity: checked ? 1 : 0 }}>
          <Check className="size-3 text-sun-ink" strokeWidth={3.5} />
        </motion.span>
      </button>
      <span onClick={() => onChange(!checked)}>{children}</span>
    </label>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-7 w-12 shrink-0 cursor-pointer rounded-full border transition-colors duration-300",
        on ? "border-leaf/60 bg-leaf" : "border-line-2 bg-card-2",
      )}
    >
      <motion.span
        initial={false}
        animate={{ x: on ? 22 : 2 }}
        transition={{ type: "spring", stiffness: 600, damping: 32 }}
        className="absolute top-[2px] left-0 block size-[22px] rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.35)]"
      />
    </button>
  );
}

export function Chips<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  size = "md",
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  layoutId: string;
  size?: "sm" | "md";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              "relative cursor-pointer rounded-full border font-medium transition-colors duration-200",
              size === "md" ? "h-9 px-3.5 text-sm" : "h-8 px-3 text-[13px]",
              active ? "border-transparent text-sun-ink" : "border-line-2 text-fg/90 hover:border-muted hover:text-fg",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-sun shadow-[0_6px_20px_-8px_rgb(255_200_0/0.8)]"
                transition={{ type: "spring", stiffness: 500, damping: 36 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
