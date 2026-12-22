import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";
import { StoreButtons } from "@/components/site/StoreButtons";
import { HeroInstrument } from "./HeroInstrument";

export function HeroSection({ showFilmLink }: { showFilmLink: boolean }) {
  const { t, locale } = useI18n();
  const site = useSiteConfig();

  return (
    <section id="hero" aria-labelledby="hero-title" className="pb-16 pt-[calc(var(--header-h)+3rem)] sm:pb-20 lg:pt-[calc(var(--header-h)+4.5rem)]" data-testid="section-hero">
      <div className="site-container grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 lg:pt-6">
          <h1
            id="hero-title"
            className={cn("display-xl text-foreground", locale === "hy" ? "max-w-none text-[clamp(2.1rem,3.6vw,3.25rem)]" : "max-w-[12ch]")}
          >
            {t("hero.title1")} {t("hero.title2")}
          </h1>
          <p className="lede mt-6">{t("hero.subtitle")}</p>
          <StoreButtons
            appStore={site.store.appStore}
            googlePlay={site.store.googlePlay}
            garmin={site.store.garmin}
            className="mt-9"
          />
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
            {t("hero.badge")}
          </p>
          {showFilmLink && (
            <a
              href="#film"
              className="group mt-9 inline-flex items-center gap-3 font-display text-[0.95rem] font-bold text-foreground"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-md border border-foreground/40 transition-colors group-hover:border-foreground group-hover:bg-foreground group-hover:text-background">
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
              </span>
              <span className="link-underline">{t("hero.watch")}</span>
            </a>
          )}
        </div>
        <div className="lg:col-span-7">
          <HeroInstrument />
        </div>
      </div>
    </section>
  );
}
