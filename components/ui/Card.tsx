import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export default function Card({ children, className, hover = false }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-[#141518]/92 border border-white/12 p-6",
        hover && "transition-colors duration-200 hover:border-white/28",
        className
      )}
    >
      {children}
    </div>
  );
}
