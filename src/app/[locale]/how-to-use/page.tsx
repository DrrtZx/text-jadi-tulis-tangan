import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { HowToUsePageView } from "@/components/pages/HowToUsePageView";
import { isLocale } from "@/lib/i18n";

export default async function LocalizedHowToUsePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return (
    <PageShell locale={locale}>
      <HowToUsePageView />
    </PageShell>
  );
}
