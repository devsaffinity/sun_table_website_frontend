"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { create } from "zustand";

type Toast = { id: number; text: string };
const useToasts = create<{ items: Toast[] }>(() => ({ items: [] }));

let seq = 0;
export function toast(text: string) {
  const id = ++seq;
  useToasts.setState((s) => ({ items: [...s.items, { id, text }] }));
  setTimeout(() => useToasts.setState((s) => ({ items: s.items.filter((t) => t.id !== id) })), 2600);
}

export function Toaster() {
  const items = useToasts((s) => s.items);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-[100] flex flex-col items-center gap-2">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="glass flex items-center gap-2.5 rounded-full border border-line-2 px-4 py-2.5 text-sm text-fg shadow-[var(--shadow-pop)]"
          >
            <span className="grid size-5 place-items-center rounded-full bg-sun text-sun-ink">
              <Check className="size-3" strokeWidth={3} />
            </span>
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
