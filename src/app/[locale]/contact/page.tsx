import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { ContactPageView } from "@/components/pages/ContactPageView";
import { isLocale } from "@/lib/i18n";

export default async function LocalizedContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return (
    <PageShell locale={locale}>
      <ContactPageView />
    </PageShell>
  );
}
