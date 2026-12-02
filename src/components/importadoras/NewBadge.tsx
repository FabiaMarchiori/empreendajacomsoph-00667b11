import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function NewBadge({ label = "NOVO", className }: { label?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#00EFFF] to-[#00B8B2] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#041329] shadow-[0_0_12px_rgba(0,239,255,0.45)]", className)}>
      <Sparkles className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}
