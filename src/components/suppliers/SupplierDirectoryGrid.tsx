import { useMemo, useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import type { SupabaseSupplier } from "@/hooks/useSupabaseSuppliers";
import { SupplierCircle } from "@/components/SupplierCircle";
import { CategorySupplierCard } from "./CategorySupplierCard";
import { getSupplierCategoryPresentation } from "./category-presentation";
import "./supplier-mobile-pair-test.css";
import { createDirectoryPresentations } from "./directory-presentation";

function DeferredDirectoryCard({ eager, children }: { eager: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(eager);
  useEffect(() => {
    if (visible) return;
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "600px" });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);
  return <div ref={ref} className="supplier-directory-deferred">{visible ? children : null}</div>;
}

export function SupplierDirectoryGrid<T extends SupabaseSupplier>({ catalog, suppliers, isFavorite, onToggleFavorite }: {
  catalog: SupabaseSupplier[]; suppliers: T[];
  isFavorite: (supplier: T) => boolean; onToggleFavorite: (id: number) => void;
}) {
  const presentations = useMemo(() => createDirectoryPresentations(catalog), [catalog]);
  return <div className="supplier-pilot-results"><div className="supplier-pilot-grid">
    {suppliers.map((supplier, index) => {
      const presentation = presentations.get(supplier.id);
      const fit = getSupplierCategoryPresentation(supplier.categorySlug)?.productFit;
      const style = fit ? {
        "--supplier-product-height-extra": `${fit.extraHeight}px`,
        "--supplier-product-bottom": `${fit.bottom}px`,
        "--supplier-caption-gap": `${fit.captionGap}px`,
      } as CSSProperties : undefined;
      return <div key={supplier.id} className="supplier-pilot supplier-pilot-mobile-pair-test supplier-directory-item" data-category={supplier.categorySlug} style={style}>
        <DeferredDirectoryCard eager={suppliers.length <= 24 || index < 12}>{presentation?.illustration ? <CategorySupplierCard supplier={supplier} category={supplier.categoria} tone={presentation.tone} illustration={presentation.illustration} isFavorite={isFavorite(supplier)} isNew={supplier.isNew} onToggleFavorite={onToggleFavorite} /> :
          <SupplierCircle id={String(supplier.id)} name={supplier.nome_loja} code={supplier.codigo_fornecedor || undefined} logo={supplier.logo_url || undefined} isNew={supplier.isNew} isFavorite={isFavorite(supplier)} onToggleFavorite={() => onToggleFavorite(supplier.id)} />}</DeferredDirectoryCard>
      </div>;
    })}
  </div></div>;
}
