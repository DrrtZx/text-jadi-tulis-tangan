import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { UpgradePageView } from "@/components/pages/UpgradePageView";

export const metadata: Metadata = { title: "Pricing Plans | ScriptSheet" };

export default function UpgradePage() {
  return (
    <PageShell locale="en">
      <UpgradePageView />
    </PageShell>
  );
}
