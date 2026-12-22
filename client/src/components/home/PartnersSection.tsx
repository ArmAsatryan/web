import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";

export function PartnersSection(_props: { index?: string }) {
  const { t } = useI18n();
  const { partners } = useSiteConfig();
  if (!partners.length) return null;
  return (
    <section id="partners" aria-labelledby="partners-title" className="pb-24 sm:pb-32" data-testid="section-partners">
      <div className="site-container grid gap-8 border-t border-foreground/70 pt-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="partners-title" className="display-md text-foreground">
            {t("partners.title1")} {t("partners.title2")}
          </h2>
          <p className="mt-3 text-muted-foreground">{t("partners.subtitle")}</p>
        </div>
        <ul className="grid grid-cols-1 border-border sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {partners.map((p, i) => (
            <li key={p.name} className={i ? "border-t border-border sm:border-l sm:border-t-0" : ""}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={p.name}
                className="group flex h-28 items-center justify-center px-8 transition-colors hover:bg-foreground/[0.03]"
                data-testid={`partner-link-${p.name.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <img src={p.logoUrl} alt={p.name} loading="lazy" className={`h-10 w-auto max-w-[200px] object-contain opacity-75 grayscale transition group-hover:opacity-100 group-hover:grayscale-0 ${p.logoDarkUrl ? "dark:hidden" : ""}`} />
                {p.logoDarkUrl && (
                  <img src={p.logoDarkUrl} alt={p.name} loading="lazy" className="hidden h-10 w-auto max-w-[200px] object-contain opacity-75 transition group-hover:opacity-100 dark:block" />
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
