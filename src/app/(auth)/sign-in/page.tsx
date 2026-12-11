"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthHeading, EMAIL_RE, SocialButtons, fakeRequest, nameFromEmail } from "@/components/auth/bits";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Controls";
import { Field } from "@/components/ui/Field";
import { useApp } from "@/lib/store";

export default function SignInPage() {
  const router = useRouter();
  const signIn = useApp((s) => s.signIn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keep, setKeep] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL_RE.test(email)) next.email = "Enter a valid email address.";
    if (password.length < 6) next.password = "Password must be at least 6 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading("email");
    await fakeRequest();
    signIn({ name: nameFromEmail(email), email });
    router.push("/explore");
  }

  async function social(p: "google" | "apple") {
    setLoading(p);
    await fakeRequest(800);
    signIn({ name: "Emma Martens", email: "emma.martens@example.com" });
    router.push("/explore");
  }

  return (
    <>
      <AuthHeading title="Welcome back">
        Sign in to save your favourite terraces and get a ping when the sun arrives.
      </AuthHeading>
      <SocialButtons onPick={social} loading={loading} />
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          aside={
            <Link href="/forgot-password" className="text-sm font-semibold text-sun hover:text-[#ffe066]">
              Forgot password?
            </Link>
          }
        />
        <Checkbox checked={keep} onChange={setKeep}>
          Keep me signed in
        </Checkbox>
        <Button type="submit" size="lg" className="mt-1 w-full" loading={loading === "email"}>
          Sign in
        </Button>
      </form>
      <p className="mt-6 text-[15px] text-muted">
        New to SunTable?{" "}
        <Link href="/sign-up" className="font-semibold text-sun hover:text-[#ffe066]">
          Create an account
        </Link>
      </p>
      <Link
        href="/explore"
        className="group mt-5 inline-flex items-center gap-2 text-sm text-fg/75 transition hover:text-fg"
      >
        Continue without an account
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
      </Link>
    </>
  );
}
