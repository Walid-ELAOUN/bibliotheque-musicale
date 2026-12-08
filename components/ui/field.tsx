import type {
  ComponentPropsWithRef,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

const baseField =
  "w-full rounded-xl border border-ink-900/15 bg-cream-50 px-3.5 text-[15px] text-ink-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition placeholder:text-ink-400 hover:border-ink-900/25 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20 disabled:cursor-not-allowed disabled:opacity-60";

export function Label({
  className,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-600",
        className,
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: ComponentPropsWithRef<"input">) {
  return <input className={cn(baseField, "h-11", className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(baseField, "min-h-28 resize-y py-3 leading-relaxed", className)}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(baseField, "h-11 cursor-pointer appearance-none pr-9", className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function FieldError({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <p className="mt-1.5 text-[12px] font-medium text-bordeaux-700" role="alert">
      {children}
    </p>
  );
}

export function HelpText({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <p className="mt-1.5 text-[12px] leading-relaxed text-ink-500">{children}</p>;
}
