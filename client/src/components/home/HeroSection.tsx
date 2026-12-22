import { ArrowDown, Play } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";
import { StoreButtons } from "@/components/site/StoreButtons";
import { ReticleMark } from "@/components/site/ReticleMark";
import heroImg from "@assets/hero-field.webp";

export function HeroSection({ showFilmLink }: { showFilmLink: boolean }) {
  const { t } = useI18n();
  const site = useSiteConfig();

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="dark relative isolate flex min-h-[100svh] items-end overflow-hidden bg-neutral-950 text-white"
      data-testid="section-hero"
    >
      <img
        src={site.heroImageUrl ?? heroImg}
        alt=""
        decoding="async"
        {...{ fetchpriority: "high" }}
        className="hero-image absolute inset-0 -z-20 h-full w-full object-cover object-[68%_center]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(6,7,9,0.94)_0%,rgba(6,7,9,0.78)_34%,rgba(6,7,9,0.25)_68%,rgba(6,7,9,0.45)_100%)]"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-neutral-950 to-transparent" />
      <ReticleMark className="pointer-events-none absolute right-[5%] top-[46%] hidden w-[min(34vw,500px)] -translate-y-1/2 lg:block" />

      <div className="site-container pb-[clamp(3.5rem,10vh,7rem)] pt-[calc(var(--header-h)+4rem)]">
        <p className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium tracking-[0.04em] text-white/85 backdrop-blur-sm">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
          {t("hero.badge")}
        </p>
        <h1 id="hero-title" className="display-xl max-w-[14ch] text-white">
          {t("hero.title1")} <span className="text-brand">{t("hero.title2")}</span>
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/75 sm:text-xl">{t("hero.subtitle")}</p>

        <StoreButtons
          tone="onDark"
          appStore={site.store.appStore}
          googlePlay={site.store.googlePlay}
          garmin={site.store.garmin}
          className="mt-10"
        />

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-white/70">
          {showFilmLink && (
            <a href="#film" className="group inline-flex items-center gap-3 font-display font-semibold tracking-[0.06em] text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 transition-colors group-hover:border-white group-hover:bg-white group-hover:text-neutral-950">
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden />
              </span>
              {t("hero.watch")}
            </a>
          )}
          <a href="#features" className="hidden items-center gap-2 transition-colors hover:text-white sm:inline-flex">
            <ArrowDown className="h-4 w-4" aria-hidden />
            {t("nav.features")}
          </a>
        </div>
      </div>
    </section>
  );
}
