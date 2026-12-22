import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { Check, Globe, Menu, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n, localeNames, type Locale } from "@/hooks/use-i18n";
import { useTheme } from "@/hooks/use-theme";
import { useSiteConfig } from "@/lib/site-config";
import { detectMobilePlatformFromNavigator } from "@/lib/storeLinks";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BrandLogo } from "./BrandLogo";
import { ActionLink } from "./Action";
import { StoreButtons } from "./StoreButtons";

const LOCALES: Locale[] = ["en", "fr", "it", "es", "hy"];

interface SiteHeaderProps {
  /** Kept for compatibility with PageShell; the bar is always solid. */
  overHero?: boolean;
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  const key = ids.join("|");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function SiteHeader(_props: SiteHeaderProps) {
  const { t, locale, setLocale } = useI18n();
  // Armenian menu labels are much longer: keep the compact menu until the window is very wide.
  const wideNav = locale === "hy";
  const desktopOnly = wideNav ? "hidden 2xl:flex" : "hidden lg:flex";
  const compactOnly = wideNav ? "flex 2xl:hidden" : "flex lg:hidden";
  const { theme, toggleTheme } = useTheme();
  const site = useSiteConfig();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const isHome = location === "/";

  const nav = useMemo(
    () =>
      site.nav.map((n) => ({
        ...n,
        href: n.href.startsWith("#") && !isHome ? `/${n.href}` : n.href,
        anchor: n.href.startsWith("#") ? n.href.slice(1) : null,
      })),
    [site.nav, isHome],
  );
  const active = useActiveSection(isHome ? (nav.map((n) => n.anchor).filter(Boolean) as string[]) : []);

  const appHref = useMemo(() => {
    if (typeof navigator === "undefined") return site.store.appStore;
    return detectMobilePlatformFromNavigator(navigator) === "android" ? site.store.googlePlay : site.store.appStore;
  }, [site.store]);

  const linkTone = "text-muted-foreground hover:text-foreground";

  const renderLink = (item: (typeof nav)[number], mobile = false) => {
    const isActive = item.anchor ? active === item.anchor : location === item.href || location.startsWith(`${item.href}/`);
    const className = mobile
      ? cn(
          "block border-b border-border py-4 font-display text-2xl font-semibold tracking-[0.01em]",
          isActive ? "text-brand" : "text-foreground",
        )
      : cn(
          "relative whitespace-nowrap rounded-md px-2 py-2 font-display text-[0.86rem] font-semibold transition-colors xl:px-3 xl:text-[0.9rem]",
          isActive ? "text-foreground" : linkTone,
        );
    const onClick = () => setOpen(false);
    const content = (
      <>
        {item.label}
        {!mobile && isActive && (
          <span aria-hidden className="absolute inset-x-2 -bottom-[13px] h-[2px] bg-line xl:inset-x-3" />
        )}
      </>
    );
    if (item.href.startsWith("/") && !item.href.startsWith("/#")) {
      return (
        <Link key={item.href} href={item.href} onClick={onClick} className={className} aria-current={isActive ? "page" : undefined}>
          {content}
        </Link>
      );
    }
    return (
      <a key={item.href} href={item.href} onClick={onClick} className={className} aria-current={isActive ? "location" : undefined}>
        {content}
      </a>
    );
  };

  const iconBtn = cn(
    "inline-flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground",
  );

  const languageMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(iconBtn, "w-auto gap-1.5 px-3 font-display text-[0.8rem] font-semibold uppercase")}
        aria-label={t("nav.language")}
        data-testid="button-language"
      >
        <Globe className="h-4 w-4" aria-hidden />
        {locale}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[10rem]">
        {LOCALES.map((l) => (
          <DropdownMenuItem
            key={l}
            onSelect={() => setLocale(l)}
            className="flex items-center justify-between gap-6"
            data-testid={`button-lang-${l}`}
            lang={l}
          >
            {localeNames[l]}
            {locale === l && <Check className="h-4 w-4 text-brand" aria-hidden />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const themeButton = (
    <button type="button" onClick={toggleTheme} className={iconBtn} aria-label={t("nav.theme")} data-testid="button-theme-toggle">
      {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
    </button>
  );

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85"
      data-testid="navbar"
    >
      <div className={cn("site-container flex h-[var(--header-h)] items-center justify-between gap-4", wideNav && "2xl:max-w-[1480px]")}>
        <Link href="/" aria-label="BALLISTiQ home" data-testid="link-home" className="rounded-md">
          <BrandLogo />
        </Link>

        <nav aria-label="Main" className={cn(desktopOnly, "min-w-0 items-center gap-0.5")}>
          {nav.map((n) => renderLink(n))}
        </nav>

        <div className={cn(desktopOnly, "shrink-0 items-center gap-1")}>
          {languageMenu}
          {themeButton}
          <ActionLink href={appHref} external className="ml-2" data-testid="link-download-nav">
            {t("nav.getApp")}
          </ActionLink>
        </div>

        <div className={cn(compactOnly, "items-center gap-1")}>
          {themeButton}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className={iconBtn} aria-label={t("nav.menu")} data-testid="button-mobile-menu">
              <Menu className="h-5 w-5" aria-hidden />
            </SheetTrigger>
            <SheetContent side="top" className="flex h-[100dvh] flex-col gap-0 overflow-y-auto border-0 p-0">
              <SheetTitle className="sr-only">{t("nav.menu")}</SheetTitle>
              <div className="site-container flex h-[var(--header-h)] shrink-0 items-center">
                <BrandLogo />
              </div>
              <nav aria-label="Main" className="site-container mt-4">
                {nav.map((n) => renderLink(n, true))}
              </nav>
              <div className="site-container mt-8 flex flex-wrap gap-2" role="group" aria-label={t("nav.language")}>
                {LOCALES.map((l) => (
                  <button
                    key={l}
                    type="button"
                    lang={l}
                    onClick={() => setLocale(l)}
                    aria-pressed={locale === l}
                    className={cn(
                      "rounded-md border px-4 py-2 text-sm transition-colors",
                      locale === l ? "border-brand bg-brand/10 text-foreground" : "border-border text-muted-foreground",
                    )}
                    data-testid={`button-lang-mobile-${l}`}
                  >
                    {localeNames[l]}
                  </button>
                ))}
              </div>
              <div className="site-container mb-10 mt-auto pt-10">
                <StoreButtons appStore={site.store.appStore} googlePlay={site.store.googlePlay} garmin={site.store.garmin} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
