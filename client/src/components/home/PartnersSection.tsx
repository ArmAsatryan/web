import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";
import { Reveal } from "@/components/site/Reveal";

export function PartnersSection({ index }: { index?: string }) {
  const { t } = useI18n();
  const { partners } = useSiteConfig();
  if (!partners.length) return null;
  return (
    <section id="partners" aria-labelledby="partners-title" className="border-b border-border py-20 sm:py-24" data-testid="section-partners">
      <div className="site-container grid gap-10 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow mb-4 flex items-center gap-3">
            {index && <span className="text-brand">{index}</span>}
            {index && <span aria-hidden className="h-px w-8 bg-border" />}
            {t("nav.partners")}
          </p>
          <h2 id="partners-title" className="font-display text-3xl font-bold sm:text-4xl">
            {t("partners.title1")} <span className="text-brand">{t("partners.title2")}</span>
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground">{t("partners.subtitle")}</p>
        </Reveal>
        <Reveal className="lg:col-span-7" delay={100}>
          <ul className="hairline-grid grid-cols-1 sm:grid-cols-2">
            {partners.map((p) => (
              <li key={p.name}>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={p.name}
                  className="group flex h-36 items-center justify-center px-8 transition-colors hover:bg-surface-2"
                  data-testid={`partner-link-${p.name.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <img
                    src={p.logoUrl}
                    alt={p.name}
                    loading="lazy"
                    className={`h-11 w-auto max-w-[220px] object-contain opacity-80 transition-opacity group-hover:opacity-100 ${p.logoDarkUrl ? "dark:hidden" : ""}`}
                  />
                  {p.logoDarkUrl && (
                    <img
                      src={p.logoDarkUrl}
                      alt={p.name}
                      loading="lazy"
                      className="hidden h-11 w-auto max-w-[220px] object-contain opacity-80 transition-opacity group-hover:opacity-100 dark:block"
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
