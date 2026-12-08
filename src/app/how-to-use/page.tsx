import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { HowToUsePageView } from "@/components/pages/HowToUsePageView";

export const metadata: Metadata = { title: "How to Use ScriptSheet | Editor Guide" };

export default function HowToUsePage() {
  return (
    <PageShell locale="en">
      <HowToUsePageView />
    </PageShell>
  );
}
