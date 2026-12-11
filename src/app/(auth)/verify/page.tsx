"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Clock3, Mail } from "lucide-react";
import { AuthHeading, BackLink, fakeRequest } from "@/components/auth/bits";
import { IconBadge } from "@/components/Brand";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { useApp } from "@/lib/store";

const LENGTH = 6;
const EXPIRY = 10 * 60;

export default function VerifyPage() {
  const router = useRouter();
  const email = useApp((s) => s.pendingEmail) || "your email";
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const [focus, setFocus] = useState(0);
  const [left, setLeft] = useState(EXPIRY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => refs.current[0]?.focus(), []);

  const code = digits.join("");
  const complete = code.length === LENGTH;

  function setAt(i: number, value: string) {
    setError(false);
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      setDigits((d) => d.map((x, j) => (j === i ? "" : x)));
      return;
    }
    // supports typing and pasting multiple digits
    setDigits((d) => {
      const next = [...d];
      clean.split("").forEach((ch, k) => {
        if (i + k < LENGTH) next[i + k] = ch;
      });
      return next;
    });
    const target = Math.min(LENGTH - 1, i + clean.length);
    refs.current[target]?.focus();
  }

  function onKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      refs.current[i - 1]?.focus();
      setDigits((d) => d.map((x, j) => (j === i - 1 ? "" : x)));
      e.preventDefault();
    }
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < LENGTH - 1) refs.current[i + 1]?.focus();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!complete || left === 0) return setError(true);
    setLoading(true);
    await fakeRequest();
    router.push("/reset-password");
  }

  function resend() {
    setLeft(EXPIRY);
    setDigits(Array(LENGTH).fill(""));
    refs.current[0]?.focus();
    toast(`New code sent to ${email}`);
  }

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <>
      <BackLink href="/forgot-password">Use a different email</BackLink>
      <IconBadge className="mb-6">
        <Mail className="size-6" />
      </IconBadge>
      <AuthHeading title="Check your email">
        We sent a 6-digit code to <span className="text-fg/90">{email}</span>. It expires in 10 minutes.
      </AuthHeading>
      <form onSubmit={submit}>
        <motion.div
          className="grid grid-cols-6 gap-2.5"
          animate={error ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
        >
          {digits.map((d, i) => (
            <div key={i} className="relative">
              <input
                ref={(el) => {
                  refs.current[i] = el;
                }}
                value={d}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${i + 1}`}
                maxLength={LENGTH}
                onFocus={(e) => {
                  setFocus(i);
                  e.target.select();
                }}
                onChange={(e) => setAt(i, e.target.value)}
                onKeyDown={(e) => onKey(i, e)}
                className={cn(
                  "font-display aspect-[0.9] w-full rounded-xl border bg-card-2/70 text-center text-[34px] text-fg caret-transparent outline-none transition-[border-color,box-shadow,transform] duration-200",
                  focus === i ? "border-sun shadow-[0_0_0_4px_rgb(255_210_31/0.12)]" : "border-line",
                  error && "border-danger/70",
                )}
              />
              {focus === i && !d && (
                <span className="pointer-events-none absolute inset-0 grid place-items-center">
                  <span className="h-7 w-[2px] animate-blink bg-sun" />
                </span>
              )}
              {d && (
                <motion.span
                  key={d + i}
                  initial={{ scale: 1.25, opacity: 0.4 }}
                  animate={{ scale: 1, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="pointer-events-none absolute inset-0 rounded-xl border border-sun"
                />
              )}
            </div>
          ))}
        </motion.div>
        <p className={cn("mt-4 flex items-center gap-2 text-sm", left < 60 ? "text-danger" : "text-muted")}>
          <Clock3 className="size-4" />
          {left === 0 ? "Code expired. Request a new one." : `Code expires in ${mm}:${ss}`}
        </p>
        <Button type="submit" size="lg" className="mt-7 w-full" loading={loading} disabled={!complete}>
          Verify code
        </Button>
      </form>
      <p className="mt-6 text-[15px] text-muted">
        Didn&apos;t get it?{" "}
        <button type="button" onClick={resend} className="cursor-pointer font-semibold text-sun hover:text-[#ffe066]">
          Resend code
        </button>
      </p>
    </>
  );
}
