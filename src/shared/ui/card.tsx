import type { HTMLAttributes } from "react";
import { cn } from "@/shared/utils/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-stone-200/80 bg-white/85 shadow-[0_24px_80px_-40px_rgba(41,37,36,0.45)] backdrop-blur",
        className,
      )}
      {...props}
    />
  );
}
