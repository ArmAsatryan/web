import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, MapPin, Send } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";
import { CONTACT_EMAIL } from "@/data/siteContent";
import { SectionHeader } from "@/components/site/SectionHeader";
import { Reveal } from "@/components/site/Reveal";
import { ActionButton } from "@/components/site/Action";
import { SOCIAL_META } from "@/components/site/SocialIcon";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  message: z.string().trim().min(1),
});
type FormData = z.infer<typeof schema>;

const fieldClass =
  "block w-full rounded-xl border border-input bg-background px-4 py-3 text-[0.95rem] text-foreground placeholder:text-muted-foreground/70 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 aria-[invalid=true]:border-destructive";

export function ContactSection({ index }: { index?: string }) {
  const { t } = useI18n();
  const site = useSiteConfig();
  const [copied, setCopied] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", message: "" } });

  const onSubmit = (data: FormData) => {
    const subject = encodeURIComponent(`Contact from ${data.name}`);
    const body = encodeURIComponent(`Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the mailto link still works */
    }
  };

  const errorText = (key: keyof FormData) =>
    errors[key] ? (
      <p id={`contact-${key}-error`} className="mt-2 text-sm text-destructive">
        {t(`contact.form.error.${key}`)}
      </p>
    ) : null;

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-border bg-surface-2/40 py-24 sm:py-32" data-testid="section-contact">
      <div className="site-container grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader id="contact-title" index={index} eyebrow={t("nav.contact")} title={t("contact.title1")} accent={t("contact.title2")} subtitle={t("contact.subtitle")} />
          <Reveal className="mt-12 space-y-8" delay={80}>
            <div>
              <p className="eyebrow mb-3">{t("contact.email")}</p>
              <div className="flex flex-wrap items-center gap-3">
                <a href={`mailto:${CONTACT_EMAIL}`} className="link-underline font-display text-2xl font-semibold text-foreground" data-testid="link-email">
                  {CONTACT_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={() => void copyEmail()}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={t("contact.copy")}
                  data-testid="button-copy-email"
                >
                  {copied ? <Check className="h-4 w-4 text-brand" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                </button>
                <span role="status" className="text-sm text-brand">
                  {copied ? t("contact.copied") : ""}
                </span>
              </div>
            </div>
            <div>
              <p className="eyebrow mb-3">{t("contact.info.address")}</p>
              <p className="flex items-start gap-2 text-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                {t("contact.info.address.value")}
              </p>
            </div>
            <div>
              <p className="eyebrow mb-3">{t("contact.social.title")}</p>
              <ul className="flex flex-wrap gap-2">
                {site.social.map(({ network, url }) => {
                  const meta = SOCIAL_META[network];
                  if (!meta) return null;
                  const Icon = meta.Icon;
                  return (
                    <li key={network + url}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-foreground transition-colors hover:border-foreground/40"
                        data-testid={`link-contact-social-${network}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden />
                        {meta.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal className="lg:col-span-6 lg:col-start-7" delay={120}>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="panel space-y-5 p-7 sm:p-10" aria-labelledby="contact-form-title">
            <h3 id="contact-form-title" className="font-display text-2xl font-semibold">
              {t("contact.form.title")}
            </h3>
            <div>
              <label htmlFor="contact-name" className="mb-2 block text-sm font-medium text-foreground">
                {t("contact.form.name")}
              </label>
              <input
                id="contact-name"
                autoComplete="name"
                placeholder={t("contact.form.name.placeholder")}
                aria-invalid={errors.name ? "true" : "false"}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                className={fieldClass}
                data-testid="input-name"
                {...register("name")}
              />
              {errorText("name")}
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-foreground">
                {t("contact.form.email")}
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                placeholder={t("contact.form.email.placeholder")}
                aria-invalid={errors.email ? "true" : "false"}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                className={fieldClass}
                data-testid="input-email"
                {...register("email")}
              />
              {errorText("email")}
            </div>
            <div>
              <label htmlFor="contact-message" className="mb-2 block text-sm font-medium text-foreground">
                {t("contact.form.message")}
              </label>
              <textarea
                id="contact-message"
                rows={5}
                placeholder={t("contact.form.message.placeholder")}
                aria-invalid={errors.message ? "true" : "false"}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                className={cn(fieldClass, "resize-y")}
                data-testid="input-message"
                {...register("message")}
              />
              {errorText("message")}
            </div>
            <ActionButton type="submit" size="lg" className="w-full" data-testid="button-send">
              <Send aria-hidden />
              {t("contact.form.submit")}
            </ActionButton>
            <p className="text-center text-xs text-muted-foreground">{t("contact.form.note")}</p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
