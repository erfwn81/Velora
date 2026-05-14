import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium tracking-wide uppercase text-xs transition-all disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hud-cyan)]/60 focus-visible:ring-offset-0",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--color-mars-rust)] text-white hover:bg-[var(--color-mars-ember)] shadow-[var(--shadow-rust)] clip-corner",
        ghost:
          "bg-transparent text-[var(--color-hud-cyan)] hover:bg-[var(--color-hud-cyan)]/10 border border-[var(--color-hud-cyan)]/30",
        hud:
          "bg-transparent text-[var(--color-hud-cyan)] border border-[var(--color-hud-cyan)]/40 hover:bg-[var(--color-hud-cyan)]/10 hover:border-[var(--color-hud-cyan)] shadow-[var(--shadow-hud)]",
        outline:
          "border border-white/15 bg-transparent text-white hover:bg-white/5",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-7 px-3",
        lg: "h-11 px-6 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { buttonVariants };
