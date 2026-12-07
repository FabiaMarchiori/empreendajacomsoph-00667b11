import { motion } from "framer-motion";
import { Heart, Loader2 } from "lucide-react";
import { useSupabaseSuppliers } from "@/hooks/useSupabaseSuppliers";
import { SupplierDirectoryGrid } from "@/components/suppliers/SupplierDirectoryGrid";
import { SupplierDirectoryHeader } from "@/components/suppliers/SupplierDirectoryHeader";
import { useSupabaseFavorites } from "@/hooks/useSupabaseFavorites";

export default function ImportadorasFavoritos() {
  const { favorites, toggle, isFavorite, isLoading: loadingFavs } = useSupabaseFavorites();
  const { data: allSuppliers, isLoading: loadingSuppliers } = useSupabaseSuppliers();

  const isLoading = loadingFavs || loadingSuppliers;
  const favSuppliers = (allSuppliers || []).filter((s) => favorites.includes(s.id));

  return (
    <div className="importadoras-favorites supplier-directory">
      <SupplierDirectoryHeader favorites />
      <p className="supplier-directory-count" aria-live="polite"><Heart size={18} aria-hidden="true" />{favSuppliers.length} importadoras salvas</p>

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 text-primary animate-spin" />
        </div>
      )}

      {!isLoading && favSuppliers.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <Heart className="h-12 w-12 text-white/20 mx-auto mb-4" />
          <p className="text-white/50 text-sm mb-2">Nenhum favorito salvo ainda.</p>
          <p className="text-white/30 text-xs">Clique no coração nas importadoras para salvar aqui.</p>
        </motion.div>
      )}

      {!isLoading && favSuppliers.length > 0 && (
        <SupplierDirectoryGrid catalog={allSuppliers || []} suppliers={favSuppliers} isFavorite={s => isFavorite(s.id)} onToggleFavorite={id => toggle(id)} />
      )}
    </div>
  );
}
