"use client";

import { forwardRef, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  aside?: React.ReactNode;
  error?: string;
  icon?: React.ReactNode;
};

export const Field = forwardRef<HTMLInputElement, InputProps>(function Field(
  { label, aside, error, icon, className, id, type = "text", ...props },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {(label || aside) && (
        <div className="flex items-center justify-between">
          {label && (
            <label htmlFor={inputId} className="text-sm font-medium text-fg/90">
              {label}
            </label>
          )}
          {aside}
        </div>
      )}
      <motion.div
        animate={error ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className={cn(
          "group relative flex h-12 items-center rounded-xl border bg-card-2/70 transition-[border-color,box-shadow,background] duration-200",
          "focus-within:border-sun focus-within:bg-card-2 focus-within:shadow-[0_0_0_4px_rgb(255_210_31/0.12)]",
          error ? "border-danger/70" : "border-line hover:border-line-2",
        )}
      >
        {icon && <span className="pl-4 text-muted group-focus-within:text-sun">{icon}</span>}
        <input
          ref={ref}
          id={inputId}
          type={isPassword && show ? "text" : type}
          className={cn(
            "h-full w-full bg-transparent px-4 text-[15px] text-fg outline-none placeholder:text-subtle",
            !!icon && "pl-3",
            isPassword && !show && "tracking-[0.2em]",
          )}
          aria-invalid={!!error}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="mr-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted transition hover:bg-white/5 hover:text-fg"
            aria-label={show ? "Hide password" : "Show password"}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={show ? "off" : "on"}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.15 }}
              >
                {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
              </motion.span>
            </AnimatePresence>
          </button>
        )}
      </motion.div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-[13px] text-danger"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
});
