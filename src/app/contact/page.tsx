import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { ContactPageView } from "@/components/pages/ContactPageView";

export const metadata: Metadata = { title: "Contact | ScriptSheet" };

export default function ContactPage() {
  return (
    <PageShell locale="en">
      <ContactPageView />
    </PageShell>
  );
}
