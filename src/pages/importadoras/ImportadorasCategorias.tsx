import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, Store } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSupabaseCategories } from "@/hooks/useSupabaseCategories";
import "./importadoras-categorias.css";

import { NewBadge } from "@/components/importadoras/NewBadge";
import { categoryShowcaseHero, getCategoryShowcaseVisual } from "@/components/importadoras/category-showcase-assets";

const displayTitle = (cat: { slug: string; categoria: string }) =>
  ["games-e-acessorios", "eletronicos"].includes(cat.slug)
    ? cat.categoria
    : (getCategoryShowcaseVisual(cat.slug)?.title ?? cat.categoria);

export default function ImportadorasCategorias() {
  const navigate = useNavigate();
  const { data: categories, isLoading, error } = useSupabaseCategories();
  const orderedCategories = [...(categories ?? [])].sort(
    (a, b) => displayTitle(a).localeCompare(displayTitle(b), "pt-BR"),
  );

  return (
    <div className="importadoras-categories importadoras-categories--showcase">
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="importadoras-categories-header"
      >
        <button
          type="button"
          onClick={() => navigate("/fornecedores/importadoras-25")}
          className="importadoras-categories-back"
          aria-label="Voltar para Importadoras 25 de Março"
        >
          <ArrowLeft size={23} />
        </button>
        <div className="importadoras-categories-heading">
          <h1>Categorias</h1>
          <p>Escolha um nicho para explorar as importadoras.</p>
        </div>
        <div className="importadoras-categories-hero" aria-hidden="true">
          <img src={categoryShowcaseHero} width={2172} height={724} alt="" decoding="async" draggable={false} />
        </div>
      </motion.header>

      {isLoading && (
        <div className="importadoras-categories-state" role="status">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Carregando categorias...</span>
        </div>
      )}
      {error && (
        <p className="importadoras-categories-state" role="alert">
          Erro ao carregar categorias. Tente novamente.
        </p>
      )}
      {!isLoading && !error && categories?.length === 0 && (
        <p className="importadoras-categories-state">
          Nenhuma categoria disponível no momento.
        </p>
      )}

      {orderedCategories.length > 0 && (
        <nav
          className="importadoras-categories-grid"
          aria-label="Categorias de importadoras"
        >
          {orderedCategories.map((cat) => {
            const visual = getCategoryShowcaseVisual(cat.slug);
            const title = displayTitle(cat);
            const imgSrc = visual?.image;
            return (
              <motion.button
                key={cat.id}
                type="button"
                onClick={() =>
                  navigate(
                    `/fornecedores/importadoras-25/categoria/${cat.slug}`,
                  )
                }
                className="importadoras-category-card"
                data-tone={visual?.tone ?? "turquoise"}
                data-category-slug={cat.slug}
                aria-label={`${title}, ${cat.count} ${cat.count === 1 ? "Importadora" : "Importadoras"}${cat.isNew ? ", Nova categoria" : ""}`}
              >
                {cat.isNew && (
                  <NewBadge label="NOVA" className="importadoras-category-new" />
                )}
                {imgSrc && (
                  <span className="importadoras-category-art" aria-hidden="true">
                    <img src={imgSrc} srcSet={`${imgSrc} 320w, ${visual?.retina ?? imgSrc} 640w`} sizes="(max-width: 767px) 170px, 250px" width={320} height={240} alt="" loading="lazy" decoding="async" draggable={false} />
                  </span>
                )}
                <span className="importadoras-category-title">{title}</span>
                <span className="importadoras-category-count">
                  <Store size={19} aria-hidden="true" />
                  <span>
                    {cat.count}{" "}
                    {cat.count === 1 ? "Importadora" : "Importadoras"}
                  </span>
                </span>
                <span
                  className="importadoras-category-arrow"
                  aria-hidden="true"
                >
                  <ArrowRight size={25} />
                </span>
              </motion.button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
