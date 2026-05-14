import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-200 ease-out disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] cursor-pointer select-none active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] shadow-sm hover:shadow-md",
        secondary:
          "bg-[var(--secondary)] text-[var(--secondary-fg)] hover:bg-[var(--secondary-hover)] shadow-sm hover:shadow-md",
        outline:
          "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--elevated)] hover:border-[var(--border-strong)]",
        ghost:
          "bg-transparent text-[var(--text)] hover:bg-[var(--elevated)]",
        subtle:
          "bg-[var(--elevated)] text-[var(--text)] hover:bg-[var(--border)] border border-[var(--border)]",
        danger:
          "bg-[var(--danger)] text-white hover:opacity-90 shadow-sm",
        hud:
          "border border-[var(--secondary)] bg-transparent text-[var(--secondary)] hover:bg-[var(--secondary)]/10",
      },
      size: {
        default: "h-10 px-4 py-2 text-sm rounded-[var(--radius-button)]",
        sm: "h-8 px-3 text-xs rounded-[var(--radius-button)]",
        lg: "h-11 px-6 text-sm rounded-[var(--radius-button)]",
        icon: "h-10 w-10 rounded-[var(--radius-button)]",
        "icon-sm": "h-8 w-8 rounded-[var(--radius-button)]",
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
