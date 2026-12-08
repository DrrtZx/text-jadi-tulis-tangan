import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { EditorialDocPageView } from "@/components/pages/EditorialDocPageView";
import { isLocale } from "@/lib/i18n";

export default async function LocalizedPrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return (
    <PageShell locale={locale}>
      <EditorialDocPageView kind="privacy" />
    </PageShell>
  );
}
