"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { AuthHeading, Rule, StrengthMeter, fakeRequest, nameFromEmail } from "@/components/auth/bits";
import { IconBadge } from "@/components/Brand";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { toast } from "@/components/ui/Toast";
import { useApp } from "@/lib/store";

export default function ResetPasswordPage() {
  const router = useRouter();
  const email = useApp((s) => s.pendingEmail) || "emma.martens@example.com";
  const signIn = useApp((s) => s.signIn);
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const long = pw.length >= 8;
  const number = /\d/.test(pw);
  const match = pw.length > 0 && pw === confirm;
  const valid = long && number && match;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setLoading(true);
    await fakeRequest();
    signIn({ name: nameFromEmail(email), email });
    toast("Password updated");
    router.push("/explore");
  }

  return (
    <>
      <IconBadge className="mb-6">
        <Lock className="size-6" />
      </IconBadge>
      <AuthHeading title="Set a new password">
        Code verified. Choose a new password for <span className="text-fg/90">{email}</span>.
      </AuthHeading>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Field label="New password" type="password" autoComplete="new-password" autoFocus placeholder="••••••••" value={pw} onChange={(e) => setPw(e.target.value)} />
        <div>
          <Field label="Confirm password" type="password" autoComplete="new-password" placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <StrengthMeter password={pw} />
        </div>
        <ul className="flex flex-col gap-2">
          <Rule ok={long}>At least 8 characters</Rule>
          <Rule ok={number}>Contains a number</Rule>
          <Rule ok={match}>Passwords match</Rule>
        </ul>
        <Button type="submit" size="lg" className="mt-1 w-full" loading={loading} disabled={!valid}>
          Save and sign in
        </Button>
      </form>
    </>
  );
}
