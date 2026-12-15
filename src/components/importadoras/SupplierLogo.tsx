import { useState } from "react";
import { Store } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shows the supplier logo, or an elegant initials placeholder until a real logo exists. */
export function SupplierLogo({ name, logo, large, loading }: { name: string; logo?: string | null; large?: boolean; loading?: "lazy" | "eager" }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = logo?.trim();
  if (url && failedUrl !== url) {
    return (
      <div className="h-full w-full rounded-full bg-white flex items-center justify-center overflow-hidden">
        <img src={url} alt={name} loading={loading} decoding="async" {...(loading === "eager" ? { fetchpriority: "high" } : {})} onError={() => setFailedUrl(url)} className="h-full w-full object-cover rounded-full" />
      </div>
    );
  }
  const initials = name.trim().split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div
      aria-label={name}
      role="img"
      className="h-full w-full rounded-full flex flex-col items-center justify-center bg-[image:var(--supplier-logo-surface,radial-gradient(circle_at_30%_25%,#13406a_0%,#0A192F_70%))]"
    >
      <Store className={cn("text-[color:var(--supplier-logo-accent,#00EFFFB3)]", large ? "h-7 w-7 mb-1" : "h-4 w-4 sm:h-5 sm:w-5 mb-0.5")} aria-hidden="true" />
      <span className={cn("font-extrabold tracking-wide text-white", large ? "text-3xl" : "text-base sm:text-lg")}>
        {initials || "?"}
      </span>
    </div>
  );
}
