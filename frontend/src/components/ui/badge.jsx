/* src/components/ui/badge.jsx */
import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "bg-blue-600/20 text-blue-300 border border-blue-500/30",
        secondary:
          "bg-white/10 text-blue-200 border border-white/20",
        destructive:
          "bg-red-600/20 text-red-300 border border-red-500/30",
        success:
          "bg-green-600/20 text-green-300 border border-green-500/30",
        warning:
          "bg-yellow-600/20 text-yellow-300 border border-yellow-500/30",
        info:
          "bg-blue-700/20 text-blue-200 border border-blue-600/30",
        outline: "text-foreground border border-white/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Badge = React.forwardRef(({ className, variant, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
});

Badge.displayName = "Badge";

export { Badge, badgeVariants };