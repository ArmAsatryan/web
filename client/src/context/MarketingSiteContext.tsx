import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Locale } from "@/hooks/use-i18n";
import { useI18n } from "@/hooks/use-i18n";
import type { MarketingSitePayload, MarketingLocale } from "@shared/marketing-site-types";

const MarketingSiteDataContext = createContext<MarketingSitePayload | null>(null);

const LOCALES: MarketingLocale[] = ["en", "fr", "it", "es", "hy"];

/** Hero lines and the `copy` map both become per-locale translation overrides. */
function buildStringOverridesFromPayload(payload: MarketingSitePayload | null): Partial<
  Record<Locale, Record<string, string>>
> | null {
  if (!payload) return null;
  const out: Partial<Record<Locale, Record<string, string>>> = {};
  const put = (loc: MarketingLocale, key: string, value: string | undefined) => {
    if (!value?.trim()) return;
    (out[loc] ??= {})[key] = value;
  };
  for (const [key, text] of Object.entries(payload.copy ?? {})) {
    for (const loc of LOCALES) put(loc, key, text?.[loc]);
  }
  for (const loc of LOCALES) {
    const h = payload.hero?.[loc];
    if (!h) continue;
    put(loc, "hero.title1", h.title1);
    put(loc, "hero.title2", h.title2);
    put(loc, "hero.subtitle", h.subtitle);
  }
  return Object.keys(out).length ? out : null;
}

const defaultPublicUrl = "https://api.ballistiq.xyz/admin/api/marketing-site/public";

export function MarketingSiteProvider({ children }: { children: ReactNode }) {
  const { applyMarketingStrings } = useI18n();
  const [payload, setPayload] = useState<MarketingSitePayload | null>(null);

  const refresh = useCallback(async () => {
    const url =
      (import.meta as ImportMeta & { env?: { VITE_MARKETING_SITE_PUBLIC_URL?: string } }).env
        ?.VITE_MARKETING_SITE_PUBLIC_URL ?? defaultPublicUrl;
    try {
      const res = await fetch(url, { credentials: "omit" });
      if (!res.ok) {
        setPayload(null);
        applyMarketingStrings(null);
        return;
      }
      const data = (await res.json()) as MarketingSitePayload;
      setPayload(data);
      applyMarketingStrings(buildStringOverridesFromPayload(data));
    } catch {
      setPayload(null);
      applyMarketingStrings(null);
    }
  }, [applyMarketingStrings]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => payload, [payload]);

  return (
    <MarketingSiteDataContext.Provider value={value}>
      {children}
    </MarketingSiteDataContext.Provider>
  );
}

export function useMarketingSitePayload(): MarketingSitePayload | null {
  return useContext(MarketingSiteDataContext);
}
