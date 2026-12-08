import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { CreateCustomFontPageView } from "@/components/pages/CreateCustomFontPageView";

export const metadata: Metadata = { title: "Create a Custom Handwriting Font | ScriptSheet" };

export default function CreateCustomFontPage() {
  return (
    <PageShell locale="en">
      <CreateCustomFontPageView />
    </PageShell>
  );
}
