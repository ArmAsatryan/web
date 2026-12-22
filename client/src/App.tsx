import { lazy, Suspense } from "react";
import { Router, Route, Switch } from "wouter";
import { ThemeContext, useThemeProvider } from "@/hooks/use-theme";
import { I18nContext, useI18nProvider } from "@/hooks/use-i18n";
import { MarketingSiteProvider } from "@/context/MarketingSiteContext";
import { HomePage } from "@/pages/HomePage";

// Secondary pages load on demand so the homepage ships less JavaScript.
const PrivacyPolicyPage = lazy(() => import("@/pages/PrivacyPolicy").then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsOfServicePage = lazy(() => import("@/pages/TermsOfService").then((m) => ({ default: m.TermsOfServicePage })));
const NewsPage = lazy(() => import("@/pages/NewsPage").then((m) => ({ default: m.NewsPage })));
const NewsDetailPage = lazy(() => import("@/pages/NewsDetailPage").then((m) => ({ default: m.NewsDetailPage })));
const ReferralRedirectPage = lazy(() => import("@/pages/ReferralRedirectPage").then((m) => ({ default: m.ReferralRedirectPage })));
const NotFound = lazy(() => import("@/pages/not-found"));

function PageFallback() {
  return <div className="min-h-screen bg-background" aria-busy="true" />;
}

function App() {
  const themeValue = useThemeProvider();
  const i18nValue = useI18nProvider();

  return (
    <ThemeContext.Provider value={themeValue}>
      <I18nContext.Provider value={i18nValue}>
        <MarketingSiteProvider>
          <Router>
          <Suspense fallback={<PageFallback />}>
          <Switch>
            <Route path="/privacy-policy" component={PrivacyPolicyPage} />
            <Route path="/terms-of-service" component={TermsOfServicePage} />
            <Route path="/news/:slug" component={NewsDetailPage} />
            <Route path="/news" component={NewsPage} />
            <Route path="/r/:code" component={ReferralRedirectPage} />
            <Route path="/" component={HomePage} />
            <Route path="/:rest+" component={NotFound} />
          </Switch>
          </Suspense>
        </Router>
        </MarketingSiteProvider>
      </I18nContext.Provider>
    </ThemeContext.Provider>
  );
}

export default App;
