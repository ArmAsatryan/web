import { cn } from "@/lib/utils";
import logoImg from "@assets/Logo_1770890960676.png";

interface BrandLogoProps {
  className?: string;
  /** Force the white version (on photography or dark stages). */
  onDark?: boolean;
  size?: "sm" | "md";
}

/** BALLISTiQ mark and wordmark. The blue lower-case "i" is part of the brand. */
export function BrandLogo({ className, onDark = false, size = "md" }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)} data-testid="logo">
      <img
        src={logoImg}
        alt=""
        width={36}
        height={36}
        aria-hidden
        className={cn(
          size === "sm" ? "h-6 w-6" : "h-8 w-8",
          onDark ? "brightness-0 invert" : "brightness-0 dark:invert",
        )}
      />
      <span
        className={cn(
          "font-display font-bold tracking-[0.12em]",
          size === "sm" ? "text-base" : "text-[1.15rem]",
          onDark ? "text-white" : "text-foreground",
        )}
      >
        BALLIST<span className="text-brand">i</span>Q
      </span>
    </span>
  );
}
