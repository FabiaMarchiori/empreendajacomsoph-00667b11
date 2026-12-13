import { useMemo, useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import type { SupabaseSupplier } from "@/hooks/useSupabaseSuppliers";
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
  return (
    <div className="supplier-directory-card-area" data-supplier-identity="official">
      <div className="importadoras-nicho supplier-pilot supplier-pilot-mobile-pair-test suppliers-official">
        <div className="supplier-pilot-results">
          <div className="supplier-pilot-grid">
            {suppliers.map((supplier, index) => {
              const presentation = presentations.get(supplier.id);
              const fit = getSupplierCategoryPresentation(supplier.categorySlug)?.productFit;
              const style = fit ? {
                "--supplier-product-height-extra": `${fit.extraHeight}px`,
                "--supplier-product-bottom": `${fit.bottom}px`,
                "--supplier-caption-gap": `${fit.captionGap}px`,
              } as CSSProperties : undefined;

              return (
                <div key={supplier.id} className="supplier-pilot supplier-directory-item" data-category={supplier.categorySlug} style={style}>
                  <DeferredDirectoryCard eager={suppliers.length <= 24 || index < 12}>
                    <CategorySupplierCard
                      officialIndex={index}
                      supplier={supplier}
                      category={supplier.categoria}
                      tone={presentation?.tone ?? "blue"}
                      illustration={presentation?.illustration}
                      isFavorite={isFavorite(supplier)}
                      isNew={supplier.isNew}
                      onToggleFavorite={onToggleFavorite}
                    />
                  </DeferredDirectoryCard>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
