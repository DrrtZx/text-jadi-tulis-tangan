import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { BlogArticlePageView } from "@/components/pages/BlogArticlePageView";
import { getGuideBySlug } from "@/lib/guides";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  return { title: guide ? `${guide.title} | ScriptSheet` : "Guide | ScriptSheet" };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <PageShell locale="en">
      <BlogArticlePageView slug={slug} />
    </PageShell>
  );
}
