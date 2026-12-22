import { BookOpen } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";
import { SectionHeader } from "@/components/site/SectionHeader";
import { Reveal } from "@/components/site/Reveal";
import { actionClass } from "@/components/site/Action";
import { ReticleFinderDialog } from "@/components/ReticleFinderDialog";
import devicesImg from "@assets/showcase-devices.webp";

export function ShowcaseSection({ index }: { index?: string }) {
  const { t } = useI18n();
  const site = useSiteConfig();
  return (
    <section id="showcase" aria-labelledby="showcase-title" className="overflow-hidden py-24 sm:py-32" data-testid="between-features-pricing-art">
      <div className="site-container">
        <SectionHeader
          id="showcase-title"
          index={index}
          eyebrow={t("showcase.eyebrow")}
          title={t("showcase.title")}
          subtitle={t("showcase.subtitle")}
          align="center"
        />
        <Reveal className="relative mt-14 sm:mt-20" delay={100}>
          <div className="relative overflow-hidden rounded-[2rem] bg-neutral-950 px-4 pb-10 pt-12 sm:px-10 sm:pt-16">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_42%,rgba(36,120,255,0.22),transparent_70%)]"
            />
            <div aria-hidden className="pointer-events-none absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <img
              src={site.showcaseImageUrl ?? devicesImg}
              alt="BALLISTiQ on two Garmin watches and three iPhones"
              width={2400}
              height={1105}
              loading="lazy"
              decoding="async"
              className="relative mx-auto h-auto w-full max-w-[1100px]"
            />
          </div>
        </Reveal>
        <Reveal className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center" delay={150}>
          <a
            href={site.store.userManual}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClass("outline", "lg")}
            data-testid="link-features-pricing-manual"
          >
            <BookOpen aria-hidden />
            {t("hero.manual")}
          </a>
          <ReticleFinderDialog triggerClassName={actionClass("outline", "lg")} />
        </Reveal>
      </div>
    </section>
  );
}
