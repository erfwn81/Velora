import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em]",
  {
    variants: {
      variant: {
        cyan: "border-[var(--color-hud-cyan)]/40 text-[var(--color-hud-cyan)] bg-[var(--color-hud-cyan)]/10",
        rust: "border-[var(--color-mars-rust)]/40 text-[var(--color-mars-ember)] bg-[var(--color-mars-rust)]/10",
        green: "border-[var(--color-hud-green)]/40 text-[var(--color-hud-green)] bg-[var(--color-hud-green)]/10",
        amber: "border-[var(--color-hud-amber)]/40 text-[var(--color-hud-amber)] bg-[var(--color-hud-amber)]/10",
        red: "border-[var(--color-hud-red)]/40 text-[var(--color-hud-red)] bg-[var(--color-hud-red)]/10",
        muted: "border-white/15 text-white/60 bg-white/5",
      },
    },
    defaultVariants: { variant: "cyan" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
