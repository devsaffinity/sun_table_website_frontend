import { AuthHero } from "@/components/auth/AuthHero";
import { Logo } from "@/components/Brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:h-dvh lg:grid-cols-2">
      <AuthHero />
      <main className="relative flex min-h-dvh flex-col overflow-y-auto px-6 py-10 sm:px-10 lg:min-h-0">
        <div className="mb-10 lg:hidden">
          <Logo href="/sign-in" />
        </div>
        <div className="my-auto w-full max-w-[400px] self-center lg:ml-[14%] lg:self-start">{children}</div>
      </main>
    </div>
  );
}
