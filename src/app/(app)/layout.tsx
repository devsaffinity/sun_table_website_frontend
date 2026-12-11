import { TopNav } from "@/components/app/TopNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <TopNav />
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}
