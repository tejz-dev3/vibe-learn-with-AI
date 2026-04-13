import type { Metadata } from "next";

import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { SiteShell } from "@/components/layout/SiteShell";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Progress, streaks, and topic analytics for VibeLearn.",
};

export default function DashboardPage() {
  return (
    <SiteShell scrollable wideCenter>
      <div className="flex min-h-0 w-full flex-col pb-10 pt-2">
        <DashboardClient />
      </div>
    </SiteShell>
  );
}
