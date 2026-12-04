import type { CSSProperties } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import "./new-badge.css";

interface NewBadgeProps {
  label?: string;
  className?: string;
  variant?: "supplier" | "category";
  rightInset?: number;
}
export function NewBadge({ label = "NOVO", className, variant, rightInset }: NewBadgeProps) {
  const supplier = variant ? variant === "supplier" : label === "NOVO";
  const style = supplier && rightInset !== undefined ? { "--supplier-new-right": `${rightInset}px` } as CSSProperties : undefined;
  return (
    <span data-supplier-new={supplier ? "" : undefined} style={style} className={cn(
      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wider",
      supplier ? "supplier-new-badge" : "bg-gradient-to-r from-[#00EFFF] to-[#00B8B2] text-[#041329] shadow-[0_0_12px_rgba(0,239,255,0.45)]",
      className,
    )}>
      <Sparkles className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}
