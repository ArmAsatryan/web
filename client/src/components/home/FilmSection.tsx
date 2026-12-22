import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";
import { SectionHeader } from "@/components/site/SectionHeader";
import { VideoFacade } from "@/components/site/VideoFacade";
import posterImg from "@assets/field-notes.webp";

export function FilmSection(_props: { index?: string }) {
  const { t } = useI18n();
  const { video } = useSiteConfig();
  return (
    <section id="film" aria-labelledby="film-title" className="pb-24 sm:pb-32">
      <div className="site-container">
        <SectionHeader id="film-title" title={t("film.title")} subtitle={t("film.subtitle")} />
        <div className="reg-marks mt-12 sm:mt-14">
          <VideoFacade youtubeId={video.youtubeId} poster={video.posterImageUrl ?? posterImg} title={t("hero.video.iframeTitle")} playLabel={t("film.play")} />
        </div>
      </div>
    </section>
  );
}
