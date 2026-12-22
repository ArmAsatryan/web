import { teamMembers } from "@/data/siteContent";
import { useI18n } from "@/hooks/use-i18n";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { pickLocalized } from "@/lib/localized-text";
import { SectionHeader } from "@/components/site/SectionHeader";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";
import armenImg from "@assets/team-armen-asatryan.webp";
import gerasimImg from "@assets/team-gerasim-israyelyan.webp";
import ishkhanImg from "@assets/team-ishkhan-gevorgyan.webp";
import spartakImg from "@assets/team-spartak-kyureghyan.webp";
import andranikImg from "@assets/team-andranik-yeghoyan.webp";
import arameImg from "@assets/team-arame-avetisyan.webp";

const imageMap: Record<string, string> = {
  Armen_Asatryan: armenImg,
  Gerasim_Israyelyan: gerasimImg,
  Ishkhan_Gevorgyan: ishkhanImg,
  Spartak_Kyureghyan: spartakImg,
  Andranik_Eghoyan: andranikImg,
  Arame_Avetisyan: arameImg,
};

/** The default CMS payload ships team rows without photos; match them to bundled photos by name. */
const bundledPhotoByName: Record<string, string> = Object.fromEntries(teamMembers.map((m) => [m.name, imageMap[m.image]]));
const bundledRoleByName: Record<string, string> = Object.fromEntries(teamMembers.map((m) => [m.name, m.role]));

export function TeamSection(_props: { index?: string }) {
  const { t, locale } = useI18n();
  const cms = useMarketingSitePayload();
  // The admin's team list decides who is shown, in what order and with which photo. Roles for the people in
  // the bundled team (data/siteContent.ts) are fixed in code and win over the role saved in the admin.
  const members =
    cms != null && Array.isArray(cms.teamMembers)
      ? cms.teamMembers.map((m) => ({
          name: m.name,
          role: bundledRoleByName[m.name.trim()] ?? pickLocalized(m.role, locale),
          photo: m.imageUrl?.trim() || bundledPhotoByName[m.name],
        }))
      : teamMembers.map((m) => ({ name: m.name, role: m.role, photo: imageMap[m.image] }));
  const { ref, inView } = useInView<HTMLUListElement>();
  if (!members.length) return null;

  return (
    <section id="team" aria-labelledby="team-title" className="pb-24 sm:pb-32" data-testid="section-team">
      <div className="site-container">
        <SectionHeader
          id="team-title"
          title={t("team.title1")}
          accent={t("team.title2")}
          subtitle={t("team.subtitle")}
        />
        <ul ref={ref} className={cn("mt-12 grid grid-cols-2 gap-x-5 gap-y-10 sm:mt-14 md:grid-cols-3 lg:grid-cols-5", inView && "in")}>
          {members.map((m, i) => (
            <li key={`${m.name}-${i}`} data-testid={`card-team-${i}`}>
              <div className="group">
                <div className="m-scan aspect-[4/5] overflow-hidden rounded-sm bg-muted" style={{ "--m-delay": `${i * 140}ms` } as React.CSSProperties}>
                  {m.photo ? (
                    <img
                      src={m.photo}
                      alt={m.name}
                      loading="lazy"
                      decoding="async"
                      width={400}
                      height={500}
                      className="h-full w-full object-cover object-top grayscale transition-[filter,transform] duration-700 group-hover:grayscale-0"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-display text-4xl font-semibold text-muted-foreground" aria-hidden>
                      {(m.name?.trim().charAt(0) || "?").toUpperCase()}
                    </div>
                  )}
                </div>
                <h3 className="mt-4 border-t border-foreground/70 pt-3 font-display text-base font-bold text-foreground">{m.name}</h3>
                <p className="mt-0.5 text-[0.95rem] text-muted-foreground">{m.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
