import type { HTMLAttributes } from "react";
import { cn } from "@/shared/utils/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-brand-border bg-white/95 shadow-[0_12px_40px_-20px_rgba(8,51,40,0.12)] backdrop-blur transition-all duration-300 hover:shadow-[0_12px_45px_-15px_rgba(8,51,40,0.18)] hover:border-brand-primary/20",
        className,
      )}
      {...props}
    />
  );
}
