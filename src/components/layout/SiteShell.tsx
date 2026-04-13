"use client";

import { memo, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { AmbientBackground } from "./AmbientBackground";
import { DesktopLeftRail } from "./DesktopLeftRail";
import { DesktopRightRail } from "./DesktopRightRail";
import { TopBrandBar } from "./TopBrandBar";

type SiteShellProps = {
  children: ReactNode;
  /** When true, main content scrolls (e.g. dashboard). When false, deck fills viewport below header. */
  scrollable?: boolean;
  /** Wider center column on lg+ for dashboard charts; default is 400px phone column. */
  wideCenter?: boolean;
};

function SiteShellComponent({
  children,
  scrollable = false,
  wideCenter = false,
}: SiteShellProps) {
  /** lg+ (1024px): 3 columns — use lg not xl so 1280×720 with scrollbar (~1264px) still gets columns + deck height. */
  const desktopGridTemplate = wideCenter
    ? "lg:grid-cols-[minmax(0,1fr)_min(42rem,100%)_minmax(0,1fr)]"
    : "lg:grid-cols-3";

  return (
    <div
      className={cn(
        "relative flex min-h-0 flex-col",
        scrollable ? "min-h-dvh" : "h-dvh overflow-hidden"
      )}
    >
      <AmbientBackground />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
        <TopBrandBar />
        <main
          className={cn(
            /* 1fr row fills height below header — fixes laptop single-column deck collapse */
            "relative grid min-h-0 grid-cols-1 grid-rows-[minmax(0,1fr)]",
            "gap-4 px-4 pb-6 pt-3 sm:gap-5 sm:px-6 lg:px-8",
            desktopGridTemplate,
            "lg:grid-rows-[minmax(0,1fr)] lg:items-stretch lg:gap-8 lg:px-10 lg:pb-8",
            "transition-[gap,padding] duration-300 ease-out",
            scrollable
              ? "scrollbar-vibe flex-1 overflow-x-hidden overflow-y-auto"
              : "flex-1 overflow-x-hidden overflow-y-hidden"
          )}
        >
          <aside
            className={cn(
              "hidden min-h-0 min-w-0 lg:block",
              "transition-opacity duration-300 ease-out"
            )}
          >
            <DesktopLeftRail />
          </aside>

          <div
            className={cn(
              "flex h-full min-h-0 w-full min-w-0 justify-center self-stretch",
              scrollable ? "min-h-0" : "overflow-hidden"
            )}
          >
            <div
              className={cn(
                "mx-auto flex w-full flex-col transition-[max-width] duration-300 ease-out",
                wideCenter
                  ? "max-w-[min(100%,42rem)] lg:w-full"
                  : "max-w-[400px]",
                scrollable ? "min-h-0 pb-2" : "h-full min-h-0 flex-1"
              )}
            >
              {children}
            </div>
          </div>

          <aside
            className={cn(
              "hidden min-h-0 min-w-0 lg:block",
              "transition-opacity duration-300 ease-out"
            )}
          >
            <DesktopRightRail />
          </aside>
        </main>
      </div>
    </div>
  );
}

export const SiteShell = memo(SiteShellComponent);
