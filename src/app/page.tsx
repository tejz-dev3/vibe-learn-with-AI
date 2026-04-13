import { AppShell } from "@/components/layout/AppShell";
import { SiteShell } from "@/components/layout/SiteShell";
import { LearnFeed } from "@/components/learn/LearnFeed";

export default function HomePage() {
  return (
    <SiteShell>
      <AppShell className="px-3 pb-4 pt-5">
        <LearnFeed />
      </AppShell>
    </SiteShell>
  );
}
