import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { EditorialDocPageView } from "@/components/pages/EditorialDocPageView";

export const metadata: Metadata = { title: "Terms of Service | ScriptSheet" };

export default function TermsPage() {
  return (
    <PageShell locale="en">
      <EditorialDocPageView kind="terms" />
    </PageShell>
  );
}
