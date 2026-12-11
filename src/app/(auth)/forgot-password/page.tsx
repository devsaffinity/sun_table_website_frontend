"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { AuthHeading, BackLink, EMAIL_RE, fakeRequest } from "@/components/auth/bits";
import { IconBadge } from "@/components/Brand";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { useApp } from "@/lib/store";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const pendingEmail = useApp((s) => s.pendingEmail);
  const setPendingEmail = useApp((s) => s.setPendingEmail);
  const [email, setEmail] = useState(pendingEmail);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) return setError("Enter a valid email address.");
    setError(undefined);
    setLoading(true);
    await fakeRequest();
    setPendingEmail(email);
    router.push("/verify");
  }

  return (
    <>
      <BackLink href="/sign-in">Back to sign in</BackLink>
      <IconBadge className="mb-6">
        <Lock className="size-6" />
      </IconBadge>
      <AuthHeading title="Forgot your password?">
        Enter the email you signed up with. We will send you a 6-digit code to reset it.
      </AuthHeading>
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
        />
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Send code
        </Button>
      </form>
    </>
  );
}
