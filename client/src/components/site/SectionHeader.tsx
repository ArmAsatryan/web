import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

interface SectionHeaderProps {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
  /** Heading id, so the section can be labelled by it. */
  id?: string;
}

/** Section opener: an instrument-style label, a display headline and a short lede. */
export function SectionHeader({
  index,
  eyebrow,
  title,
  accent,
  subtitle,
  align = "left",
  action,
  className,
  id,
}: SectionHeaderProps) {
  const centered = align === "center";
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-5",
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between md:gap-10",
        className,
      )}
    >
      <div className={cn("max-w-3xl", centered && "mx-auto")}>
        <p className="eyebrow mb-5 flex items-center gap-3">
          {index && <span className="text-brand">{index}</span>}
          {index && <span aria-hidden className="h-px w-8 bg-border" />}
          <span>{eyebrow}</span>
        </p>
        <h2 id={id} className="display-lg text-foreground">
          {title}
          {accent && (
            <>
              {" "}
              <span className="text-brand">{accent}</span>
            </>
          )}
        </h2>
        {subtitle && <p className={cn("lede mt-5 max-w-2xl", centered && "mx-auto")}>{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
