"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Compass, Heart, SlidersHorizontal, UserRound } from "lucide-react";
import { Avatar, Logo } from "@/components/Brand";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/cn";
import { SearchBox } from "./SearchBox";

const LINKS = [
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/favorites", label: "Favorites", icon: Heart },
  { href: "/settings", label: "Settings", icon: SlidersHorizontal },
];

export function TopNav() {
  const pathname = usePathname();
  const user = useApp((s) => s.user);
  const hydrated = useApp((s) => s.hydrated);

  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center gap-2 border-b sm:gap-4 border-line bg-ink/80 px-4 backdrop-blur-xl sm:px-6">
      <div className="shrink-0 lg:w-[340px]">
        <Logo compact />
      </div>
      <div className="flex min-w-0 flex-1 justify-center">
        <SearchBox />
      </div>
      <nav className="flex shrink-0 items-center sm:gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex h-10 items-center gap-2 rounded-xl px-2.5 text-[15px] sm:px-3 font-medium transition-colors",
                active ? "text-fg" : "text-muted hover:text-fg",
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-xl border border-line bg-card-2"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon className={cn("relative size-[18px]", active && "text-sun")} fill={active && href === "/favorites" ? "currentColor" : "none"} />
              <span className="relative hidden md:inline">{label}</span>
            </Link>
          );
        })}
        <Link href={user ? "/settings" : "/sign-in"} className="ml-1 hidden transition-transform hover:scale-105 sm:ml-2 sm:block" aria-label="Account">
          {hydrated && user ? (
            <Avatar name={user.name} />
          ) : (
            <span className="grid size-9 place-items-center rounded-full border border-line-2 bg-card-2 text-muted">
              <UserRound className="size-[18px]" />
            </span>
          )}
        </Link>
      </nav>
    </header>
  );
}
