import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SupplierLogo } from "@/components/importadoras/SupplierLogo";
import { NewBadge } from "@/components/importadoras/NewBadge";

interface SupplierCircleProps {
  id: string;
  name: string;
  logo?: string;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void | (() => void);
  basePath?: string;
  code?: string;
  isNew?: boolean;
  imageLoading?: "eager" | "lazy";
}

export function SupplierCircle({ id, name, logo, isFavorite, onToggleFavorite, code, isNew, imageLoading, basePath = "/fornecedores/importadoras-25" }: SupplierCircleProps) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center gap-2 group relative">
      {onToggleFavorite && (
        <button
          aria-label={`${isFavorite ? "Remover" : "Adicionar"} ${name} ${isFavorite ? "dos" : "aos"} favoritos`}
          aria-pressed={!!isFavorite}
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(id); }}
          className="absolute -top-1 -right-1 z-10 p-1.5 rounded-full bg-card/80 backdrop-blur-sm border border-border/40 hover:border-primary/40 transition-colors"
        >
          <Heart className={cn("h-3.5 w-3.5 transition-colors", isFavorite ? "fill-current text-[color:var(--supplier-favorite-accent,#00EFFF)]" : "text-white/40 hover:text-white/70")} />
        </button>
      )}
      <button
        aria-label={`Ver fornecedor ${name}`}
        onClick={() => navigate(`${basePath}/fornecedor/${id}`)}
        className="h-20 w-20 sm:h-24 sm:w-24 lg:h-28 lg:w-28 rounded-full border-[3px] border-primary/30 hover:border-primary/60 bg-card flex items-center justify-center overflow-hidden transition-all duration-200 group-hover:shadow-glow-sm group-hover:scale-105"
      >
        <SupplierLogo name={name} logo={logo} loading={imageLoading} />
      </button>
      {isNew && <NewBadge topInset={onToggleFavorite ? -6 : 0} />}
      <span className="text-xs text-white text-center leading-tight max-w-[90px] truncate">{name}</span>
      {code && <span className="text-[10px] font-mono tracking-wide text-muted-foreground -mt-1">{code}</span>}
    </div>
  );
}
