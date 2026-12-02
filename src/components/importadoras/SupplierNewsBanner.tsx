import { ArrowRight, Megaphone, Store, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { useNovidades } from "@/hooks/useNovidades";
import shoppingBag from "@/assets/suppliers/news/shopping-bag-256.webp";
import shoppingBagRetina from "@/assets/suppliers/news/shopping-bag-512.webp";
import openBox from "@/assets/suppliers/news/open-box-256.webp";
import openBoxRetina from "@/assets/suppliers/news/open-box-512.webp";
import "./supplier-news-banner.css";

/** Home and Central only; all figures remain derived from the existing catalog. */
export function SupplierNewsBanner({ home = false }: { home?: boolean }) {
  const { hasNews, newSuppliers, newCategories } = useNovidades();
  if (!hasNews) return null;

  return (
    <aside
      className={`supplier-news-banner supplier-news-banner--${home ? "home" : "central"}`}
      aria-label="Novidades da Central de Fornecedores"
    >
      <div className="supplier-news-banner-art" aria-hidden="true">
        <img className="supplier-news-banner-box" src={openBox} srcSet={`${openBox} 256w, ${openBoxRetina} 512w`} sizes="(max-width: 767px) 90px, 160px" alt="" width="256" height="171" decoding="async" />
        <img className="supplier-news-banner-bag" src={shoppingBag} srcSet={`${shoppingBag} 256w, ${shoppingBagRetina} 512w`} sizes="(max-width: 767px) 70px, 120px" alt="" width="256" height="231" decoding="async" />
      </div>
      <div className="supplier-news-banner-copy">
        {home && (
          <div className="supplier-news-banner-eyebrow">
            <Megaphone size={25} aria-hidden="true" />
            <span>NOVIDADES</span>
          </div>
        )}
        <h2>{home ? <>Novos fornecedores <span>e categorias</span> no ar!</> : "Novidades na Central de Fornecedores"}</h2>
        {home ? (
          <dl className="supplier-news-banner-counts">
            <div>
              <Store size={27} aria-hidden="true" />
              <dt>{newSuppliers === 1 ? "novo fornecedor" : "novos fornecedores"}</dt>
              <dd><span aria-hidden="true">+</span><strong>{newSuppliers}</strong></dd>
            </div>
            <div>
              <Tag size={27} aria-hidden="true" />
              <dt>{newCategories === 1 ? "nova categoria" : "novas categorias"}</dt>
              <dd><span aria-hidden="true">+</span><strong>{newCategories}</strong></dd>
            </div>
          </dl>
        ) : (
          <p className="supplier-news-banner-inline-counts">
            <span>+<strong>{newSuppliers}</strong> {newSuppliers === 1 ? "novo fornecedor" : "novos fornecedores"}</span>
            <span aria-hidden="true">•</span>
            <span>+<strong>{newCategories}</strong> {newCategories === 1 ? "nova categoria" : "novas categorias"}</span>
          </p>
        )}
      </div>
      <Link className="supplier-news-banner-action" to={home ? "/fornecedores" : "/fornecedores/importadoras-25/categorias"}>
        {home ? "Explorar novidades" : "Ver categorias"}
        <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </aside>
  );
}
