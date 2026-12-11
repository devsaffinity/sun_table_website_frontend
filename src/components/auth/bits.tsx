"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import { AppleIcon, GoogleIcon } from "@/components/Brand";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function nameFromEmail(email: string) {
  const local = email.split("@")[0] ?? "";
  return (
    local
      .split(/[._-]+/)
      .filter(Boolean)
      .map((p) => p[0]!.toUpperCase() + p.slice(1))
      .join(" ") || "Guest"
  );
}

export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7">
      <h2 className="font-display text-[44px] leading-[1.05] tracking-[-0.02em]">{title}</h2>
      {children && <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{children}</p>}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group mb-7 inline-flex items-center gap-2 text-sm text-fg/80 transition hover:text-fg">
      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
      {children}
    </Link>
  );
}

export function SocialButtons({ onPick, loading }: { onPick: (p: "google" | "apple") => void; loading?: string | null }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="ghost" size="lg" loading={loading === "google"} onClick={() => onPick("google")}>
          <GoogleIcon /> Google
        </Button>
        <Button type="button" variant="ghost" size="lg" loading={loading === "apple"} onClick={() => onPick("apple")}>
          <AppleIcon /> Apple
        </Button>
      </div>
      <div className="my-6 flex items-center gap-4 text-[13px] text-subtle">
        <span className="h-px flex-1 bg-line" />
        or use your email
        <span className="h-px flex-1 bg-line" />
      </div>
    </>
  );
}

export function passwordScore(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/\d/.test(pw)) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return pw.length === 0 ? 0 : Math.max(1, s);
}

const LABELS = ["", "Weak password", "Okay password", "Strong password", "Very strong password"];

export function StrengthMeter({ password, hint }: { password: string; hint?: string }) {
  const score = passwordScore(password);
  const color = score >= 3 ? "bg-leaf" : score === 2 ? "bg-sun" : "bg-danger";
  return (
    <div className="mt-3">
      <div className="grid grid-cols-4 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-1 overflow-hidden rounded-full bg-white/10">
            <motion.span
              className={cn("block h-full rounded-full", color)}
              initial={false}
              animate={{ width: i < score ? "100%" : "0%" }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
            />
          </span>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-muted">
        {password ? LABELS[score] : "Use 8+ characters with a number"}
        {password && hint && <span className="text-subtle"> • {hint}</span>}
      </p>
    </div>
  );
}

export function Rule({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className={cn("flex items-center gap-2.5 text-sm transition-colors", ok ? "text-fg/90" : "text-subtle")}>
      <span className="relative grid size-4 place-items-center">
        <motion.span
          initial={false}
          animate={{ scale: ok ? 1 : 0, opacity: ok ? 1 : 0 }}
          className="absolute"
          transition={{ type: "spring", stiffness: 600, damping: 20 }}
        >
          <Check className="size-4 text-leaf" strokeWidth={3} />
        </motion.span>
        <motion.span
          initial={false}
          animate={{ scale: ok ? 0 : 1 }}
          className="size-1.5 rounded-full bg-subtle"
        />
      </span>
      {children}
    </li>
  );
}

export const fakeRequest = (ms = 900) => new Promise((r) => setTimeout(r, ms));
