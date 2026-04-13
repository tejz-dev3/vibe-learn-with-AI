import { AppShell } from "@/components/layout/AppShell";
import { SiteShell } from "@/components/layout/SiteShell";
import { LearnFeed } from "@/components/learn/LearnFeed";

export default function HomePage() {
  return (
    <SiteShell>
      <AppShell className="px-3 pb-6 pt-5 sm:px-4">
        <LearnFeed />
      </AppShell>
    </SiteShell>
  );
}
