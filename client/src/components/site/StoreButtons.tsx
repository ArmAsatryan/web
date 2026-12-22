import { SiApple, SiGoogleplay } from "react-icons/si";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import garminIqLogo from "@assets/Garmin_Connect_IQ_logo.png";

interface StoreButtonsProps {
  appStore: string;
  googlePlay: string;
  garmin?: string;
  /** "onDark" for photography, "auto" follows the theme. */
  tone?: "onDark" | "auto";
  className?: string;
}

function StoreLink({
  href,
  top,
  bottom,
  icon,
  tone,
  testId,
}: {
  href: string;
  top: string;
  bottom: string;
  icon: React.ReactNode;
  tone: "onDark" | "auto";
  testId: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={testId}
      className={cn(
        "group inline-flex h-[3.25rem] w-[12.75rem] shrink-0 items-center gap-3 rounded-md border px-4 transition-colors duration-150 active:translate-y-px",
        tone === "onDark"
          ? "border-white/15 bg-white text-graphite hover:bg-white/90"
          : "border-foreground bg-foreground text-background hover:bg-foreground/90",
      )}
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center [&_svg]:h-5 [&_svg]:w-5">{icon}</span>
      <span className="flex flex-col text-left leading-none">
        <span className="text-[0.65rem] font-medium opacity-70">{top}</span>
        <span className="mt-1 font-display text-[0.95rem] font-bold">{bottom}</span>
      </span>
    </a>
  );
}

export function StoreButtons({ appStore, googlePlay, garmin, tone = "auto", className }: StoreButtonsProps) {
  const { t } = useI18n();
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <StoreLink
        href={appStore}
        top={t("hero.appstore.top")}
        bottom={t("hero.appstore.bottom")}
        icon={<SiApple aria-hidden />}
        tone={tone}
        testId="link-appstore"
      />
      <StoreLink
        href={googlePlay}
        top={t("hero.google.top")}
        bottom={t("hero.google.bottom")}
        icon={<SiGoogleplay aria-hidden />}
        tone={tone}
        testId="link-googleplay"
      />
      {garmin && (
        <StoreLink
          href={garmin}
          top={t("hero.garmin.top")}
          bottom={t("hero.garmin.bottom")}
          icon={<img src={garminIqLogo} alt="" width={24} height={24} className="h-6 w-6 object-contain" />}
          tone={tone}
          testId="link-garmin-iq"
        />
      )}
    </div>
  );
}
