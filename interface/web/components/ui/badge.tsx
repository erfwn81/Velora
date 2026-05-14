import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
  {
    variants: {
      variant: {
        primary:
          "border-transparent bg-[var(--primary)]/15 text-[var(--primary)]",
        secondary:
          "border-transparent bg-[var(--secondary)]/15 text-[var(--secondary)]",
        success:
          "border-transparent bg-[var(--success)]/15 text-[var(--success)]",
        warning:
          "border-transparent bg-[var(--warning)]/15 text-[var(--warning)]",
        danger:
          "border-transparent bg-[var(--danger)]/15 text-[var(--danger)]",
        muted:
          "border-[var(--border)] bg-[var(--elevated)] text-[var(--text-dim)]",
        outline:
          "border-[var(--border)] bg-transparent text-[var(--text-dim)]",
        // Legacy aliases used by older Mars-themed pages
        cyan: "border-transparent bg-[var(--secondary)]/15 text-[var(--secondary)]",
        rust: "border-transparent bg-[var(--primary)]/15 text-[var(--primary)]",
        green: "border-transparent bg-[var(--success)]/15 text-[var(--success)]",
        amber: "border-transparent bg-[var(--warning)]/15 text-[var(--warning)]",
        red: "border-transparent bg-[var(--danger)]/15 text-[var(--danger)]",
      },
    },
    defaultVariants: { variant: "primary" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
