import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors [&>svg]:size-3 [&>svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "border-[color:rgba(var(--overlay),0.08)] bg-[color:rgba(var(--overlay),0.06)] text-zinc-300",
        outline: "border-[color:rgba(var(--overlay),0.12)] bg-transparent text-zinc-400",
        indigo: "border-indigo-500/25 bg-indigo-500/10 text-indigo-300",
        emerald: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
        rose: "border-rose-500/25 bg-rose-500/10 text-rose-300",
        amber: "border-amber-500/25 bg-amber-500/10 text-amber-300",
        sky: "border-sky-500/25 bg-sky-500/10 text-sky-300",
        violet: "border-violet-500/25 bg-violet-500/10 text-violet-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
