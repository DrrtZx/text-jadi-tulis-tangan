import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { BlogIndexPageView } from "@/components/pages/BlogIndexPageView";

export const metadata: Metadata = { title: "Guides and Recipes | ScriptSheet" };

export default function BlogPage() {
  return (
    <PageShell locale="en">
      <BlogIndexPageView />
    </PageShell>
  );
}
