import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { HomePageView } from "@/components/pages/HomePageView";
import { isLocale } from "@/lib/i18n";

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return (
    <PageShell locale={locale}>
      <HomePageView />
    </PageShell>
  );
}
