import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { OurUsersPageView } from "@/components/pages/OurUsersPageView";

export const metadata: Metadata = { title: "Workflows & Users | ScriptSheet" };

export default function OurUsersPage() {
  return (
    <PageShell locale="en">
      <OurUsersPageView />
    </PageShell>
  );
}
