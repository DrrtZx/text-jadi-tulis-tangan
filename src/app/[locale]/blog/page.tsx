import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { BlogIndexPageView } from "@/components/pages/BlogIndexPageView";
import { isLocale } from "@/lib/i18n";

export default async function LocalizedBlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return (
    <PageShell locale={locale}>
      <BlogIndexPageView />
    </PageShell>
  );
}
