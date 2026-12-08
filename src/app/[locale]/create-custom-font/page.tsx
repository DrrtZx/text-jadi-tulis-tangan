import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { CreateCustomFontPageView } from "@/components/pages/CreateCustomFontPageView";
import { isLocale } from "@/lib/i18n";

export default async function LocalizedCreateCustomFontPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return (
    <PageShell locale={locale}>
      <CreateCustomFontPageView />
    </PageShell>
  );
}
