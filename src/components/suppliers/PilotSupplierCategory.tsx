import { useState } from "react";
import { Grid2X2, Heart, Loader2, SlidersHorizontal, Sparkles } from "lucide-react";
import type { SupabaseSupplier } from "@/hooks/useSupabaseSuppliers";
import { useRecentRecords } from "@/hooks/useRecentRecords";
import { matchesSupplier } from "@/lib/supplierSearch";
import { SupplierCategoryGrid, SupplierCategoryLayout } from "./SupplierCategoryLayout";
import { getSupplierCategoryPresentation } from "./category-presentation";

interface PilotSupplierCategoryProps {
  slug: string;
  title: string;
  suppliers?: SupabaseSupplier[];
  isLoading: boolean;
  error: unknown;
  isFavorite: (id: number | string) => boolean;
  onToggleFavorite: (id: number | string) => void;
}

export function PilotSupplierCategory({ slug, title, suppliers, isLoading, error, isFavorite, onToggleFavorite }: PilotSupplierCategoryProps) {
  const displayTitle = getSupplierCategoryPresentation(slug)?.title ?? title;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "favorites" | "new">("all");
  const [sort, setSort] = useState("name");
  const liveSuppliers = useRecentRecords(suppliers);
  const filtered = (liveSuppliers ?? []).filter(s =>
    matchesSupplier(s, search) && (filter !== "favorites" || isFavorite(s.id)) && (filter !== "new" || s.isNew)
  ).sort((a, b) => sort === "recent"
    ? (Date.parse(b.created_at ?? "") || 0) - (Date.parse(a.created_at ?? "") || 0) || a.id - b.id
    : (sort === "reverse" ? -1 : 1) * a.nome_loja.localeCompare(b.nome_loja, "pt-BR", { numeric: true }) || a.id - b.id
  );

  return (
    <SupplierCategoryLayout
      slug={slug}
      title={displayTitle}
      eyebrow="Importadoras 25 de Março"
      countLabel={`${filtered.length} importadoras encontradas`}
      backTo="/fornecedores/importadoras-25/categorias"
      backLabel="Voltar para Categorias"
      search={search}
      onSearchChange={setSearch}
      searchLabel="Buscar nesta categoria"
      searchPlaceholder="Buscar nesta categoria..."
    >
      <div className="supplier-pilot-toolbar">
        <div className="supplier-pilot-filters" role="group" aria-label="Filtrar fornecedores desta categoria">
          <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}><Grid2X2 size={16} aria-hidden="true" />Todos ({suppliers?.length ?? 0})</button>
          <button type="button" aria-label="Favoritos desta categoria" aria-pressed={filter === "favorites"} onClick={() => setFilter("favorites")}><Heart size={17} aria-hidden="true" /><span className="supplier-pilot-filter-label">Favoritos</span></button>
          <button type="button" aria-label="Novos fornecedores desta categoria" aria-pressed={filter === "new"} onClick={() => setFilter("new")}><Sparkles size={16} aria-hidden="true" /><span className="supplier-pilot-filter-label">Novos fornecedores</span></button>
        </div>
        <label className="supplier-pilot-sort"><span>Ordenar:</span><SlidersHorizontal size={18} className="supplier-pilot-sort-mobile-icon" aria-hidden="true" />
          <select aria-label="Ordenar fornecedores" value={sort} onChange={event => setSort(event.target.value)}>
            <option value="name">Nome A–Z</option><option value="reverse">Nome Z–A</option><option value="recent">Mais recentes</option>
          </select>
        </label>
      </div>
      {isLoading && <div className="importadoras-nicho-state" role="status"><Loader2 className="h-6 w-6 text-primary animate-spin" /><span>Carregando importadoras...</span></div>}
      {!isLoading && error && <p className="importadoras-nicho-state" role="alert">Erro ao carregar importadoras. Tente novamente.</p>}
      {!isLoading && !error && filtered.length === 0 && <div className="importadoras-nicho-state" role="status"><p>Nenhum fornecedor encontrado com os filtros selecionados. <button type="button" className="supplier-pilot-empty-action" onClick={() => { setFilter("all"); setSearch(""); }}>Limpar filtros</button></p></div>}
      {!isLoading && !error && filtered.length > 0 && (
        <SupplierCategoryGrid
          slug={slug}
          title={displayTitle}
          catalog={suppliers}
          suppliers={filtered}
          isFavorite={(supplier) => isFavorite(supplier.id)}
          onToggleFavorite={onToggleFavorite}
        />
      )}
    </SupplierCategoryLayout>
  );
}
