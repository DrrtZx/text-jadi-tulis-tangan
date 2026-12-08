import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { BlogArticlePageView } from "@/components/pages/BlogArticlePageView";
import { isLocale } from "@/lib/i18n";

export default async function LocalizedBlogArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return (
    <PageShell locale={locale}>
      <BlogArticlePageView slug={slug} />
    </PageShell>
  );
}
