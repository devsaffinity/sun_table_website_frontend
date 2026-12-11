"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, UserRound } from "lucide-react";
import { Avatar } from "@/components/Brand";
import { Button } from "@/components/ui/Button";
import { Chips, Toggle } from "@/components/ui/Controls";
import { toast } from "@/components/ui/Toast";
import { AREAS, areaById } from "@/lib/data";
import { requestAlerts } from "@/lib/alerts";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/cn";

export default function SettingsPage() {
  const router = useRouter();
  const user = useApp((s) => s.user);
  const hydrated = useApp((s) => s.hydrated);
  const settings = useApp((s) => s.settings);
  const update = useApp((s) => s.updateSettings);
  const signOut = useApp((s) => s.signOut);
  const setLocation = useApp((s) => s.setLocation);

  return (
    <div className="h-full overflow-y-auto">
      <motion.div
        className="mx-auto max-w-[680px] px-6 py-12"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.06 } } }}
      >
        <Item>
          <h1 className="font-display text-[48px] leading-none">Settings</h1>
          <p className="mt-3 text-[15px] text-muted">Saved in this browser</p>
        </Item>

        <Section title="Account">
          <Row>
            {hydrated && user ? (
              <>
                <Avatar name={user.name} className="size-11 text-sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{user.name}</p>
                  <p className="truncate text-sm text-muted">{user.email}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    signOut();
                    router.push("/sign-in");
                  }}
                >
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <span className="grid size-11 place-items-center rounded-full bg-card-2 text-muted">
                  <UserRound className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-semibold">Browsing as a guest</p>
                  <p className="text-sm text-muted">Sign in to sync favorites across devices.</p>
                </div>
                <Button size="sm" onClick={() => router.push("/sign-in")}>
                  Sign in
                </Button>
              </>
            )}
          </Row>
        </Section>

        <Section title="Location">
          <Row>
            <Text title="Live location" desc="Keeps the map centred on you as you move. Uses your browser's location permission." />
            <Toggle
              label="Live location"
              on={settings.liveLocation}
              onChange={(v) => {
                update({ liveLocation: v });
                if (v) setLocation("unknown");
                toast(v ? "We'll ask for your location on Explore" : "Live location off");
              }}
            />
          </Row>
          <Row>
            <Text title="Default area" desc="Shown when location is off or blocked." />
            <AreaSelect value={settings.defaultArea} onChange={(id) => update({ defaultArea: id })} />
          </Row>
        </Section>

        <Section title="Notifications">
          <Row>
            <Text title="Sun alerts for favorites" desc="Browser notification when a saved terrace gets sun." />
            <Toggle
              label="Sun alerts"
              on={settings.sunAlerts}
              onChange={async (v) => {
                if (!v) return update({ sunAlerts: false });
                const ok = await requestAlerts();
                update({ sunAlerts: ok });
                if (!ok) toast("Notifications are blocked in this browser");
              }}
            />
          </Row>
        </Section>

        <Section title="Display">
          <Row>
            <Text title="Distance units" desc="Used for distances and walking times." />
            <Chips
              size="sm"
              layoutId="units"
              value={settings.units}
              onChange={(units) => update({ units })}
              options={[
                { value: "metres", label: "Metres" },
                { value: "miles", label: "Miles" },
              ]}
            />
          </Row>
          <Row>
            <Text title="Map style" desc="Dark is easier on the eyes outdoors at night." />
            <Chips
              size="sm"
              layoutId="mapstyle"
              value={settings.mapStyle}
              onChange={(mapStyle) => update({ mapStyle })}
              options={[
                { value: "dark", label: "Dark" },
                { value: "light", label: "Light" },
              ]}
            />
          </Row>
        </Section>
      </motion.div>
    </div>
  );
}

const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } };

function Item({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div variants={item} className={className}>
      {children}
    </motion.div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Item className="mt-9">
      <h2 className="mb-3 text-[13px] font-semibold tracking-[0.12em] text-muted uppercase">{title}</h2>
      <div className="divide-y divide-line rounded-2xl border border-line bg-card">{children}</div>
    </Item>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-4 px-5 py-4">{children}</div>;
}

function Text({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="font-semibold">{title}</p>
      <p className="mt-0.5 max-w-[420px] text-sm leading-snug text-muted">{desc}</p>
    </div>
  );
}

function AreaSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-[15px] hover:bg-white/5"
      >
        <span className="text-fg/90">{areaById(value).name}</span>
        <span className="flex items-center gap-1 font-semibold text-sun">
          Change <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="glass absolute top-11 right-0 z-20 w-64 rounded-xl border border-line-2 p-1.5 shadow-[var(--shadow-pop)]"
          >
            {AREAS.map((a) => (
              <li key={a.id}>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(a.id);
                    setOpen(false);
                    toast(`Default area set to ${a.name}`);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-white/[0.06]"
                >
                  {a.name}
                  {a.id === value && <Check className="size-4 text-sun" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
