"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthHeading, EMAIL_RE, SocialButtons, StrengthMeter, fakeRequest, passwordScore } from "@/components/auth/bits";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Controls";
import { Field } from "@/components/ui/Field";
import { useApp } from "@/lib/store";

type Errors = { name?: string; email?: string; password?: string; terms?: string };

export default function SignUpPage() {
  const router = useRouter();
  const signIn = useApp((s) => s.signIn);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Tell us your name.";
    if (!EMAIL_RE.test(email)) next.email = "Enter a valid email address.";
    if (password.length < 8 || !/\d/.test(password)) next.password = "Use 8+ characters with a number.";
    if (!agree) next.terms = "Please accept the terms to continue.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading("email");
    await fakeRequest();
    signIn({ name: name.trim(), email });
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
      <AuthHeading title="Create your account">Save terraces you love and get a browser alert when they get sun.</AuthHeading>
      <SocialButtons onPick={social} loading={loading} />
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <Field label="Full name" autoComplete="name" placeholder="Emma Martens" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <div>
          <Field
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          <StrengthMeter password={password} hint={passwordScore(password) >= 3 ? "8+ characters with a number" : undefined} />
        </div>
        <div>
          <Checkbox checked={agree} onChange={(v) => { setAgree(v); setErrors((er) => ({ ...er, terms: undefined })); }}>
            I agree to the{" "}
            <a href="#" className="text-fg underline-offset-2 hover:underline">Terms of Service</a> and{" "}
            <a href="#" className="text-fg underline-offset-2 hover:underline">Privacy Policy</a>
          </Checkbox>
          {errors.terms && <p className="mt-2 text-[13px] text-danger">{errors.terms}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" loading={loading === "email"}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-[15px] text-muted">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-sun hover:text-[#ffe066]">
          Sign in
        </Link>
      </p>
    </>
  );
}
