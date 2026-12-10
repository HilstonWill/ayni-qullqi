import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", {
  variants: {
    variant: {
      default: "bg-andino-light text-andino-dark",
      verde: "bg-green-100 text-green-800",
      ambar: "bg-amber-100 text-amber-800",
      rojo: "bg-red-100 text-red-800",
      outline: "border border-stone-300 text-stone-700",
      nueva: "bg-terracota text-white",
      demo: "bg-stone-800 text-white",
    },
  },
  defaultVariants: { variant: "default" },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
