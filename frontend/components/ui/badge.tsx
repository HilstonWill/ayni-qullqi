import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", {
  variants: {
    variant: {
      default: "bg-andino-light text-andino-dark",
      verde: "bg-[#E7F4EC] text-semaforo-verde ring-1 ring-inset ring-semaforo-verde/20",
      ambar: "bg-oro-light text-semaforo-ambarTexto ring-1 ring-inset ring-semaforo-ambar/30",
      rojo: "bg-[#FBEAE8] text-semaforo-rojo ring-1 ring-inset ring-semaforo-rojo/20",
      outline: "border border-linea text-tinta-suave",
      nueva: "bg-terracota text-white",
      demo: "bg-tinta text-white",
    },
  },
  defaultVariants: { variant: "default" },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
