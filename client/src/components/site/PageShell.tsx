import type { ReactNode } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { TopoBackground } from "./TopoBackground";

interface PageShellProps {
  children: ReactNode;
  overHero?: boolean;
}

/** Header, skip link, main landmark and footer shared by every public page. */
export function PageShell({ children, overHero = false }: PageShellProps) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen flex-col text-foreground">
      <TopoBackground />
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t("a11y.skip")}
      </a>
      <SiteHeader overHero={overHero} />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
