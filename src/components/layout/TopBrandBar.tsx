"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo } from "react";

import { cn } from "@/lib/utils";

function TopBrandBarComponent() {
  const pathname = usePathname();

  const nav = [
    { href: "/", label: "Learn" },
    { href: "/dashboard", label: "Dashboard" },
  ];

  return (
    <header className="relative z-20 shrink-0 border-b border-white/[0.06] bg-black/20 px-4 py-3 backdrop-blur-xl transition-[padding,background-color] duration-300 ease-out sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-indigo-500/30 to-fuchsia-500/20 text-sm font-bold tracking-tight text-white shadow-[0_0_24px_rgba(99,102,241,0.25)]">
            VL
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
              VibeLearn
            </p>
            <p className="text-sm font-medium text-zinc-200">
              Learn faster. Think smarter.
            </p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-1.5 sm:justify-end" aria-label="Main">
          {nav.map(({ href, label }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export const TopBrandBar = memo(TopBrandBarComponent);
