import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { UpgradePageView } from "@/components/pages/UpgradePageView";
import { isLocale } from "@/lib/i18n";

export default async function LocalizedUpgradePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return (
    <PageShell locale={locale}>
      <UpgradePageView />
    </PageShell>
  );
}
