import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useInView } from "@/hooks/use-in-view";

interface SectionHeaderProps {
  /** Not shown: kept so older call sites keep compiling. */
  index?: string;
  /** Not shown: kept so older call sites keep compiling. */
  eyebrow?: string;
  title: ReactNode;
  /** Second half of the headline, shown in the same style as the first. */
  accent?: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
  /** Heading id, so the section can be labelled by it. */
  id?: string;
  /** Light text for headers placed on the graphite bands. */
  onDark?: boolean;
}

/**
 * Data-sheet section opener: a full-width rule, the headline on the left and the description
 * on the right, aligned to the same top line.
 */
export function SectionHeader({ title, accent, subtitle, align = "left", action, className, id, onDark }: SectionHeaderProps) {
  const centered = align === "center";
  const { ref, inView } = useInView<HTMLElement>();
  return (
    <header
      ref={ref}
      className={cn("relative grid gap-5 pt-6 sm:pt-8 lg:grid-cols-12 lg:gap-8", inView && "in", centered && "text-left", className)}
    >
      {/* The section's top rule draws across when the header scrolls into view. */}
      <span aria-hidden className={cn("m-rule absolute inset-x-0 top-0 h-px", onDark ? "bg-white/40" : "bg-foreground/70")} />
      <h2 id={id} className={cn("m-wipe display-lg lg:col-span-6", onDark ? "text-white" : "text-foreground")}>
        {title}
        {accent ? <> {accent}</> : null}
      </h2>
      {(subtitle || action) && (
        <div className="m-fade flex flex-col items-start gap-5 lg:col-span-5 lg:col-start-8 lg:pt-2">
          {subtitle && <p className={cn("lede", onDark && "text-white/70")}>{subtitle}</p>}
          {action}
        </div>
      )}
    </header>
  );
}
