import { officialSupplierHeroes } from "./official-heroes";
import { useMemo, useState, type CSSProperties } from "react";
import { ArrowLeft, Grid2X2, Heart, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { SupabaseSupplier } from "@/hooks/useSupabaseSuppliers";
import { matchesSupplier } from "@/lib/supplierSearch";
import "./supplier-mobile-pair-test.css";
import { SupplierCategoryHero } from "./SupplierCategoryHero";
import { ProgressiveSupplierItems } from "./ProgressiveSupplierItems";
import { CategorySupplierCard } from "./CategorySupplierCard";
import { createSupplierPresentations, distributeSupplierTones, getSupplierCategoryPresentation } from "./category-presentation";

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
  const navigate = useNavigate();
  const categoryPresentation = getSupplierCategoryPresentation(slug);
  const displayTitle = categoryPresentation?.title ?? title;
  const heroStyle = categoryPresentation?.heroSize ? {
    "--supplier-hero-width": categoryPresentation.heroSize[0],
    "--supplier-hero-height": categoryPresentation.heroSize[1],
    ...(categoryPresentation.heroCopyCompactShift !== undefined ? { "--supplier-hero-copy-compact-transform": `translateY(${categoryPresentation.heroCopyCompactShift}px)` } : {}),
    ...(categoryPresentation.heroCopyDesktopShift !== undefined ? { "--supplier-hero-copy-transform": `translateY(${categoryPresentation.heroCopyDesktopShift}px)` } : {}),
    ...(categoryPresentation.productFit ? {
      "--supplier-product-height-extra": `${categoryPresentation.productFit.extraHeight}px`,
      "--supplier-product-bottom": `${categoryPresentation.productFit.bottom}px`,
      "--supplier-caption-gap": `${categoryPresentation.productFit.captionGap}px`,
    } : {}),
  } as CSSProperties : undefined;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "favorites" | "new">("all");
  const [sort, setSort] = useState("name");
  const presentations = useMemo(() => createSupplierPresentations(slug, suppliers ?? []), [slug, suppliers]);
  const filtered = (suppliers ?? []).filter(s =>
    matchesSupplier(s, search) && (filter !== "favorites" || isFavorite(s.id)) && (filter !== "new" || s.isNew)
  ).sort((a, b) => sort === "recent"
    ? (Date.parse(b.created_at ?? "") || 0) - (Date.parse(a.created_at ?? "") || 0) || a.id - b.id
    : (sort === "reverse" ? -1 : 1) * a.nome_loja.localeCompare(b.nome_loja, "pt-BR", { numeric: true }) || a.id - b.id
  );
  const tones = distributeSupplierTones(filtered);
  const words = displayTitle.split(" ");
  const highlight = words.pop();

  return (
    <div className="importadoras-nicho supplier-pilot supplier-pilot-mobile-pair-test suppliers-official" style={heroStyle} data-category={slug}>
      <header className="importadoras-nicho-header">
        <button type="button" onClick={() => navigate("/fornecedores/importadoras-25/categorias")} className="importadoras-nicho-back" aria-label="Voltar para Categorias"><ArrowLeft size={23} /></button>
        <div className="importadoras-nicho-heading">
          <p className="importadoras-nicho-eyebrow">Importadoras 25 de Março</p>
          <h1>{words.length > 0 && `${words.join(" ")} `}<span>{highlight}</span></h1>
          <p className="importadoras-nicho-count" aria-live="polite">{filtered.length} importadoras encontradas</p>
        </div>
        <SupplierCategoryHero image={officialSupplierHeroes[slug] ?? categoryPresentation.hero} preload={categoryPresentation.preloadHero} />
      </header>
      <div className="importadoras-nicho-search">
        <Search size={22} aria-hidden="true" />
        <input type="search" aria-label="Buscar nesta categoria" placeholder="Buscar nesta categoria..." value={search} onChange={event => setSearch(event.target.value)} />
      </div>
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
      {isLoading && <div className="supplier-pilot-results" role="status">
        <span className="sr-only">Carregando importadoras...</span>
        <div aria-hidden="true" className="supplier-pilot-grid">
          {[0, 1, 2, 3, 4, 5].map(index => <div key={index} className="category-supplier-card supplier-category-skeleton" />)}
        </div>
      </div>}
      {!isLoading && error && <p className="importadoras-nicho-state" role="alert">Erro ao carregar importadoras. Tente novamente.</p>}
      {!isLoading && !error && filtered.length === 0 && <div className="importadoras-nicho-state" role="status"><p>Nenhum fornecedor encontrado com os filtros selecionados. <button type="button" className="supplier-pilot-empty-action" onClick={() => { setFilter("all"); setSearch(""); }}>Limpar filtros</button></p></div>}
      {!isLoading && !error && filtered.length > 0 && <div className="supplier-pilot-results"><div className="supplier-pilot-grid">
        <ProgressiveSupplierItems key={JSON.stringify([slug, search, filter, sort])} items={filtered} itemKey={s => s.id} render={(s, index) => {
          const presentation = presentations.get(s.id);
          return presentation?.illustration ? <CategorySupplierCard officialIndex={index} key={s.id} supplier={s} category={displayTitle} tone={tones.get(s.id) ?? presentation.tone} illustration={presentation.illustration} isFavorite={isFavorite(s.id)} isNew={s.isNew} onToggleFavorite={onToggleFavorite} /> : null;
        }} />
      </div></div>}
    </div>
  );
}
