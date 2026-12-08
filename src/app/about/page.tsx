import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { EditorialDocPageView } from "@/components/pages/EditorialDocPageView";

export const metadata: Metadata = { title: "About | ScriptSheet" };

export default function AboutPage() {
  return (
    <PageShell locale="en">
      <EditorialDocPageView kind="about" />
    </PageShell>
  );
}
