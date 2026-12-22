import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { setPageMeta } from "@/lib/seo";
import { useI18n } from "@/hooks/use-i18n";
import { PageShell } from "@/components/site/PageShell";
import { ReticleMark } from "@/components/site/ReticleMark";
import { actionClass } from "@/components/site/Action";

export default function NotFound() {
  const { t } = useI18n();
  useEffect(() => {
    setPageMeta({
      title: "Page Not Found | BALLISTiQ",
      description: "The page you requested could not be found.",
      path: typeof window !== "undefined" ? window.location.pathname || "/" : "/",
      index: false,
    });
  }, []);
  return (
    <PageShell>
      <section className="site-container flex min-h-[78vh] flex-col items-start justify-center gap-6 pt-[var(--header-h)] md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="eyebrow mb-5">404</p>
          <h1 className="display-lg text-foreground">{t("notFound.title")}</h1>
          <p className="lede mt-5">{t("notFound.body")}</p>
          <Link href="/" className={actionClass("primary", "lg", "mt-10")}>
            <ArrowLeft aria-hidden />
            {t("news.backHome")}
          </Link>
        </div>
        <ReticleMark className="hidden w-80 text-foreground md:block" />
      </section>
    </PageShell>
  );
}
