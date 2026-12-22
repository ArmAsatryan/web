import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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
  return (
    <header
      className={cn(
        "grid gap-5 border-t pt-6 sm:pt-8 lg:grid-cols-12 lg:gap-8",
        onDark ? "border-white/40" : "border-foreground/70",
        centered && "text-left",
        className,
      )}
    >
      <h2 id={id} className={cn("display-lg lg:col-span-6", onDark ? "text-white" : "text-foreground")}>
        {title}
        {accent ? <> {accent}</> : null}
      </h2>
      {(subtitle || action) && (
        <div className="flex flex-col items-start gap-5 lg:col-span-5 lg:col-start-8 lg:pt-2">
          {subtitle && <p className={cn("lede", onDark && "text-white/70")}>{subtitle}</p>}
          {action}
        </div>
      )}
    </header>
  );
}
