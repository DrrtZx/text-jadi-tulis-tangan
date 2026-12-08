import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { EditorialDocPageView } from "@/components/pages/EditorialDocPageView";

export const metadata: Metadata = { title: "Privacy Policy | ScriptSheet" };

export default function PrivacyPage() {
  return (
    <PageShell locale="en">
      <EditorialDocPageView kind="privacy" />
    </PageShell>
  );
}
