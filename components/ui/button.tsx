import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "gold";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary:
    "bg-navy-800 text-cream-50 shadow-sm hover:bg-navy-900 active:bg-navy-950 disabled:bg-navy-800/50",
  secondary:
    "border border-ink-900/15 bg-cream-50/60 text-ink-900 hover:border-gold-500/60 hover:bg-cream-50",
  ghost: "text-ink-700 hover:bg-ink-900/5 hover:text-ink-950",
  danger:
    "bg-navy-700 text-cream-50 hover:bg-navy-800 focus-visible:outline-navy-700",
  gold: "bg-gold-600 text-cream-50 hover:bg-gold-700",
};

const sizes: Record<Size, string> = {
  sm: "h-9 gap-1.5 rounded-lg px-3 text-[13px]",
  md: "h-11 gap-2 rounded-xl px-5 text-sm",
  lg: "h-12 gap-2 rounded-xl px-6 text-[15px]",
  icon: "size-10 rounded-full",
};

export function buttonClasses(
  variant: Variant = "primary",
  size: Size = "md",
  className?: string,
) {
  return cn(
    "inline-flex select-none items-center justify-center font-medium tracking-[-0.01em] transition-colors duration-200 disabled:pointer-events-none disabled:opacity-55",
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      {...props}
    />
  );
}
