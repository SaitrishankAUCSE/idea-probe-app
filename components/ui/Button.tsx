"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#080808] text-white hover:bg-[#1D1D1D] border border-[#080808]",
  secondary:
    "bg-white text-[#111111] border border-black/[0.12] hover:border-black/30",
  ghost:
    "bg-transparent text-[#686C70] hover:text-[#111111] hover:bg-black/[0.04]",
  danger:
    "bg-[#9E3330] text-white hover:bg-[#7F1D1D]",
};

const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-3.5 h-8 text-[11px] rounded-[2px]",
  md: "px-4 h-9 text-[12px] rounded-[2px]",
  lg: "px-6 h-11 text-[13px] rounded-[2px]",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  className,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 focus-ring cursor-pointer",
        isDisabled && "opacity-50 cursor-not-allowed",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
