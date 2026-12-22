import { Link } from "wouter";
import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";
import { CONTACT_EMAIL } from "@/data/siteContent";
import { BrandLogo } from "./BrandLogo";
import { SOCIAL_META } from "./SocialIcon";
import { StoreButtons } from "./StoreButtons";

export function SiteFooter() {
  const { t } = useI18n();
  const site = useSiteConfig();
  const year = new Date().getFullYear();

  const columns: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
    {
      title: t("footer.product"),
      links: [
        { label: t("nav.features"), href: "/#features" },
        { label: t("nav.pricing"), href: "/#pricing" },
        { label: t("nav.business"), href: "/#b2b" },
        { label: t("hero.manual"), href: site.store.userManual, external: true },
      ],
    },
    {
      title: t("footer.company"),
      links: [
        { label: t("nav.news"), href: "/news" },
        { label: t("nav.team"), href: "/#team" },
        { label: t("nav.partners"), href: "/#partners" },
        { label: t("nav.contact"), href: "/#contact" },
      ],
    },
    {
      title: t("footer.legal"),
      links: [
        { label: t("footer.privacy"), href: "/privacy-policy" },
        { label: t("footer.terms"), href: "/terms-of-service" },
      ],
    },
  ];

  return (
    <footer className="dark bg-graphite text-foreground" data-testid="footer">
      <div className="site-container grid gap-12 py-16 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <BrandLogo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">{t("footer.tagline")}</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="link-underline mt-5 inline-block text-sm text-foreground">
            {CONTACT_EMAIL}
          </a>
          <ul className="mt-6 flex gap-2" aria-label={t("contact.social.title")}>
            {site.social.map(({ network, url }) => {
              const meta = SOCIAL_META[network];
              if (!meta) return null;
              const Icon = meta.Icon;
              return (
                <li key={network + url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={meta.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-foreground/60 hover:text-foreground"
                    data-testid={`link-social-${network}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-4">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="mb-4 font-display text-sm font-bold text-foreground">{col.title}</h2>
              <ul className="space-y-3">
                {col.links.map((l) =>
                  l.external ? (
                    <li key={l.label}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="link-underline text-[0.95rem] text-muted-foreground hover:text-foreground">
                        {l.label}
                      </a>
                    </li>
                  ) : l.href.startsWith("/#") ? (
                    <li key={l.label}>
                      <a href={l.href} className="link-underline text-[0.95rem] text-muted-foreground hover:text-foreground">
                        {l.label}
                      </a>
                    </li>
                  ) : (
                    <li key={l.label}>
                      <Link href={l.href} className="link-underline text-[0.95rem] text-muted-foreground hover:text-foreground">
                        {l.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <h2 className="mb-4 font-display text-sm font-bold text-foreground">{t("footer.apps")}</h2>
            <StoreButtons
              appStore={site.store.appStore}
              googlePlay={site.store.googlePlay}
              className="max-sm:flex-col max-sm:[&>a]:w-full lg:flex-col lg:[&>a]:w-full"
            />
          </div>
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="site-container flex flex-col gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} BALLISTiQ. {t("footer.rights")}
          </p>
          <p>{t("contact.info.address.value")}</p>
        </div>
      </div>
    </footer>
  );
}
