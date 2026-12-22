import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "light" | "outline" | "ghost";
type Size = "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-display font-semibold tracking-[0.04em] transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  light: "bg-white text-neutral-950 hover:bg-white/85",
  outline: "border border-foreground/20 text-foreground hover:border-foreground/50 hover:bg-foreground/[0.04]",
  ghost: "text-foreground hover:bg-foreground/[0.06]",
};

const sizes: Record<Size, string> = {
  md: "h-10 px-5 text-[0.82rem]",
  lg: "h-12 px-7 text-[0.9rem]",
};

export function actionClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
}

/** Link styled as a button. External links open in a new tab safely. */
export const ActionLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & CommonProps & { external?: boolean }>(
  function ActionLink({ variant = "primary", size = "md", className, external, ...props }, ref) {
    return (
      <a
        ref={ref}
        className={actionClass(variant, size, className)}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      />
    );
  },
);

export const ActionButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & CommonProps>(
  function ActionButton({ variant = "primary", size = "md", className, type = "button", ...props }, ref) {
    return <button ref={ref} type={type} className={actionClass(variant, size, className)} {...props} />;
  },
);
