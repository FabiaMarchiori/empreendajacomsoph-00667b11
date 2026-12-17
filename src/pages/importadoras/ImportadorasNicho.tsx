import { brasCategoryTitle } from "@/lib/brasSupplierCategories";
import { ProgressiveSupplierItems } from "@/components/suppliers/ProgressiveSupplierItems";
import { PilotSupplierCategory } from "@/components/suppliers/PilotSupplierCategory";
import { isSupplierCardPilot } from "@/components/suppliers/category-presentation";
import { motion } from "framer-motion";
import { ArrowLeft, Search, Loader2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { useSupabaseCategories } from "@/hooks/useSupabaseCategories";
import { useSupabaseSuppliers } from "@/hooks/useSupabaseSuppliers";
import { SupplierCircle } from "@/components/SupplierCircle";
import { useSupabaseFavorites } from "@/hooks/useSupabaseFavorites";
import { getCategoryHeader } from "@/components/importadoras/category-header-assets";
import "./importadoras-nicho.css";

export default function ImportadorasNicho() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const { toggle, isFavorite } = useSupabaseFavorites();
  const premiumCards = isSupplierCardPilot(slug);
  const { data: categories } = useSupabaseCategories(!premiumCards);
  const { data: suppliers, isLoading, error } = useSupabaseSuppliers(slug);

  const category = categories?.find((c) => c.slug === slug);
  const filtered = (suppliers || []).filter((s) =>
    s.nome_loja.toLowerCase().includes(search.toLowerCase()),
  );
  const header = getCategoryHeader(slug);
  const brasTitle = brasCategoryTitle(slug ?? "");
  const useStoredTitle = ["games-e-acessorios", "eletronicos"].includes(slug ?? "");
  const title = brasTitle ?? ((useStoredTitle ? category?.categoria : header?.title ?? category?.categoria) || "Categoria");
  if (premiumCards) {
    return <PilotSupplierCategory slug={slug!} title={title} suppliers={suppliers} isLoading={isLoading} error={error} isFavorite={isFavorite} onToggleFavorite={toggle} />;
  }
  const words = title.split(" ");
  const highlight = words.pop();

  return (
    <div className="importadoras-nicho">
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="importadoras-nicho-header"
      >
        <button
          type="button"
          onClick={() => navigate(brasTitle ? "/fornecedores" : "/fornecedores/importadoras-25/categorias")}
          className="importadoras-nicho-back"
          aria-label={brasTitle ? "Voltar para Central de Fornecedores" : "Voltar para Categorias"}
        >
          <ArrowLeft size={23} />
        </button>
        <div className="importadoras-nicho-heading">
          <p className="importadoras-nicho-eyebrow">{brasTitle ? "Fornecedores do Brás" : "Importadoras 25 de Março"}</p>
          <h1>
            {words.length > 0 && `${words.join(" ")} `}
            <span>{highlight}</span>
          </h1>
          <p className="importadoras-nicho-count" aria-live="polite">
            {filtered.length} importadoras encontradas
          </p>
        </div>
        {header && (
          <img
            className="importadoras-nicho-header-art"
            src={header.image}
            width={header.width}
            height={header.height}
            alt=""
            aria-hidden="true"
            draggable={false}
          />
        )}
      </motion.header>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="importadoras-nicho-search"
      >
        <Search size={22} aria-hidden="true" />
        <input
          type="search"
          aria-label="Buscar nesta categoria"
          placeholder="Buscar nesta categoria..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </motion.div>

      {isLoading && (
        <div className="importadoras-nicho-state" role="status">
          <Loader2 className="h-6 w-6 text-primary animate-spin" />
          <span>Carregando importadoras...</span>
        </div>
      )}
      {!isLoading && error && (
        <p className="importadoras-nicho-state" role="alert">
          Erro ao carregar importadoras. Tente novamente.
        </p>
      )}
      {!isLoading && !error && filtered.length === 0 && (
        <p className="importadoras-nicho-state">
          Nenhuma importadora encontrada nesta categoria.
        </p>
      )}
      {!isLoading && filtered.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="importadoras-nicho-grid"
        >
          <ProgressiveSupplierItems key={JSON.stringify([slug, search])} items={filtered} itemKey={s => s.id} render={(s, i) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="importadoras-nicho-supplier"
            >
              <SupplierCircle
                id={String(s.id)}
                name={s.nome_loja}
                code={s.codigo_fornecedor || undefined}
                isNew={s.isNew}
                logo={s.logo_url || undefined}
                imageLoading={i < 3 ? "eager" : "lazy"}
                isFavorite={isFavorite(s.id)}
                onToggleFavorite={() => toggle(s.id)}
              />
            </motion.div>
          )} />
        </motion.div>
      )}
    </div>
  );
}
