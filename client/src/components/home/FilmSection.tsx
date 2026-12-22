import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";
import { SectionHeader } from "@/components/site/SectionHeader";
import { Reveal } from "@/components/site/Reveal";
import { VideoFacade } from "@/components/site/VideoFacade";
import posterImg from "@assets/field-notes.webp";

export function FilmSection({ index }: { index?: string }) {
  const { t } = useI18n();
  const { video } = useSiteConfig();
  return (
    <section id="film" aria-labelledby="film-title" className="py-24 sm:py-32">
      <div className="site-container">
        <SectionHeader id="film-title" index={index} eyebrow={t("film.eyebrow")} title={t("film.title")} subtitle={t("film.subtitle")} />
        <Reveal className="mt-12 sm:mt-16" delay={80}>
          <VideoFacade
            youtubeId={video.youtubeId}
            poster={video.posterImageUrl ?? posterImg}
            title={t("hero.video.iframeTitle")}
            playLabel={t("film.play")}
            className="shadow-2xl"
          />
        </Reveal>
      </div>
    </section>
  );
}
