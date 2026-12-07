import { ArrowRight, Megaphone, Store, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { useNovidades } from "@/hooks/useNovidades";
import { useId } from "react";
import homeDesktop320 from "@/assets/suppliers/news/home-desktop-320.webp";
import homeDesktop640 from "@/assets/suppliers/news/home-desktop-640.webp";
import homeMobile320 from "@/assets/suppliers/news/home-mobile-320.webp";
import homeMobile640 from "@/assets/suppliers/news/home-mobile-640.webp";
import centralDesktop320 from "@/assets/suppliers/news/central-desktop-320.webp";
import centralDesktop640 from "@/assets/suppliers/news/central-desktop-640.webp";
import centralMobile320 from "@/assets/suppliers/news/central-mobile-320.webp";
import centralMobile640 from "@/assets/suppliers/news/central-mobile-640.webp";
import "./supplier-news-banner.css";

/** Home and Central only; all figures remain derived from the existing catalog. */
export function SupplierNewsBanner({ home = false, artworkSrc }: { home?: boolean; artworkSrc?: string }) {
  const { hasNews, newSuppliers, newCategories } = useNovidades();
  const curveId = `news-${useId().replace(/:/g, "")}`;
  if (!hasNews) return null;

  return (
    <aside
      className={`supplier-news-banner supplier-news-banner--${home ? "home" : "central"}`}
      aria-label="Novidades da Central de Fornecedores"
    >
      <svg className="supplier-news-banner-curves" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={curveId} x1="0" x2="1">
            <stop offset="0" stopColor="#EC168C" />
            <stop offset=".4" stopColor="#FF5277" />
            <stop offset=".7" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#00E5D9" />
          </linearGradient>
        </defs>
        <g className="supplier-news-banner-curve-glow" fill="none" strokeWidth="15">
          <path d="M-20 235 Q110 75 265 -25" stroke="#00E5D9" />
          <path d="M630 -20 Q875 -15 1020 115" stroke="#EC168C" />
          <path d="M-30 245 C150 375 325 215 475 262 S780 345 1030 250" stroke={`url(#${curveId})`} />
        </g>
        <g fill="none" strokeWidth="1.5">
          <path d="M-20 235 Q110 75 265 -25" stroke="#00E5D9" />
          <path d="M630 -20 Q875 -15 1020 115" stroke="#EC168C" />
          <path d="M-30 245 C150 375 325 215 475 262 S780 345 1030 250" stroke={`url(#${curveId})`} />
        </g>
      </svg>
      <picture className="supplier-news-banner-art" aria-hidden="true">
        {!artworkSrc && <source media="(max-width: 767px)" srcSet={home ? `${homeMobile320} 320w, ${homeMobile640} 640w` : `${centralMobile320} 320w, ${centralMobile640} 640w`} sizes={home ? "38vw" : "32vw"} />}
        <img
          src={artworkSrc ?? (home ? homeDesktop320 : centralDesktop320)}
          srcSet={artworkSrc ? undefined : home ? `${homeDesktop320} 320w, ${homeDesktop640} 640w` : `${centralDesktop320} 320w, ${centralDesktop640} 640w`}
          sizes={home ? "30vw" : "20vw"}
          alt=""
          width="320"
          height={home ? 323 : 287}
          decoding="async"
        />
      </picture>
      <div className="supplier-news-banner-copy">
        {home && (
          <div className="supplier-news-banner-eyebrow">
            <Megaphone size={25} aria-hidden="true" />
            <span>NOVIDADES</span>
          </div>
        )}
        <h2>{home ? <>Novos fornecedores <br /><span>e categorias</span> no ar!</> : "Novidades na Central de Fornecedores"}</h2>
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
