"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "sun" | "ghost" | "outline" | "link";
type Size = "md" | "lg" | "sm";

const variants: Record<Variant, string> = {
  sun: "btn-sun font-semibold hover:brightness-105",
  ghost: "bg-card-2 text-fg border border-line hover:bg-[#2a2925] hover:border-line-2 font-semibold",
  outline: "bg-transparent text-fg border border-line-2 hover:bg-white/5 font-semibold",
  link: "bg-transparent text-sun font-semibold hover:text-[#ffe066] px-0",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm rounded-lg",
  md: "h-11 px-5 text-[15px] rounded-xl",
  lg: "h-12 px-6 text-[15px] rounded-xl",
};

export function Button({
  variant = "sun",
  size = "md",
  loading,
  className,
  children,
  disabled,
  ...props
}: HTMLMotionProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <motion.button
      whileHover={disabled || loading ? undefined : { y: -1 }}
      whileTap={disabled || loading ? undefined : { scale: 0.98, y: 0 }}
      disabled={disabled || loading}
      className={cn(
        "relative inline-flex cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap transition-[background,border-color,filter,color,opacity] duration-200 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun",
        variants[variant],
        variant !== "link" && sizes[size],
        className,
      )}
      {...props}
    >
      <span className={cn("inline-flex items-center gap-2 transition-opacity", loading && "opacity-0")}>
        {children as React.ReactNode}
      </span>
      {loading && <Loader2 className="absolute size-5 animate-spin" />}
    </motion.button>
  );
}
