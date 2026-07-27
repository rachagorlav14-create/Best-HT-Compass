import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-white/10 bg-white/[0.06] text-white",
        gold: "border-gold/30 bg-gold/10 text-gold",
        teal: "border-teal/30 bg-teal/10 text-teal",
        emerald: "border-emerald/30 bg-emerald/10 text-emerald",
        amber: "border-amber-400/35 bg-amber-400/10 text-amber-200",
        red: "border-red-400/35 bg-red-500/10 text-red-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
