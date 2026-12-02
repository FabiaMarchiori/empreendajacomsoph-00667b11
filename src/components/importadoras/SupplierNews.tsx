import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import { useNovidades } from "@/hooks/useNovidades";
import "./supplier-news.css";

export function SupplierNews({ home = false }: { home?: boolean }) {
  const { hasNews, newSuppliers, newCategories } = useNovidades();
  if (!hasNews) return null;
  return <aside className="supplier-news" aria-label="Novidades da Central de Fornecedores">
    <Sparkles className="supplier-news-icon" aria-hidden="true" />
    <div className="supplier-news-copy">
      <h2>{home ? "Mais oportunidades para o seu negócio!" : "Novidades na Central de Fornecedores"}</h2>
      {home && <p>Nossa Central de Fornecedores cresceu. Descubra novos contatos e explore novas categorias de produtos para revenda.</p>}
      <p className="supplier-news-counts">
        <span>{newSuppliers} {newSuppliers === 1 ? "novo fornecedor" : "novos fornecedores"}</span>
        <span>{newCategories} {newCategories === 1 ? "nova categoria" : "novas categorias"}</span>
      </p>
    </div>
    <Link to="/fornecedores?novos=1">{home ? "Explorar novidades" : "Ver novos fornecedores"}<ArrowRight size={16} aria-hidden="true" /></Link>
  </aside>;
}
