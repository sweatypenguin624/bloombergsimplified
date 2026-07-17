import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-indigo-500 to-indigo-600 text-white shadow-[0_1px_0_0_rgba(255,255,255,0.2)_inset,0_8px_24px_-8px_rgba(99,102,241,0.6)] hover:from-indigo-400 hover:to-indigo-600 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.25)_inset,0_10px_28px_-8px_rgba(99,102,241,0.75)] active:scale-[0.98]",
        secondary:
          "border border-[color:rgba(var(--overlay),0.08)] bg-[color:rgba(var(--overlay),0.05)] text-zinc-200 hover:border-[color:rgba(var(--overlay),0.14)] hover:bg-[color:rgba(var(--overlay),0.09)] active:scale-[0.98]",
        ghost:
          "text-zinc-400 hover:bg-[color:rgba(var(--overlay),0.06)] hover:text-zinc-100 active:scale-[0.98]",
        outline:
          "border border-[color:rgba(var(--overlay),0.1)] bg-transparent text-zinc-300 hover:border-[color:rgba(var(--overlay),0.18)] hover:bg-[color:rgba(var(--overlay),0.04)] hover:text-zinc-100 active:scale-[0.98]",
        destructive:
          "bg-rose-500/10 text-rose-300 ring-1 ring-rose-500/25 ring-inset hover:bg-rose-500/20 active:scale-[0.98]",
      },
      size: {
        default: "h-9 px-4",
        sm: "h-8 gap-1.5 rounded-md px-3 text-[13px]",
        lg: "h-10 rounded-lg px-6",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
