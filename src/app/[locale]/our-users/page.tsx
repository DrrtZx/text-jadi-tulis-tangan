import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { OurUsersPageView } from "@/components/pages/OurUsersPageView";
import { isLocale } from "@/lib/i18n";

export default async function LocalizedOurUsersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return (
    <PageShell locale={locale}>
      <OurUsersPageView />
    </PageShell>
  );
}
