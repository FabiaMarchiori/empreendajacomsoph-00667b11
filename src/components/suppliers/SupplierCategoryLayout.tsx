import { useMemo, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CategorySupplierCard, type CategoryCardSupplier } from "./CategorySupplierCard";
import { SupplierCategoryHero } from "./SupplierCategoryHero";
import { createSupplierPresentations, distributeSupplierTones, getSupplierCategoryPresentation } from "./category-presentation";
import { officialSupplierHeroes } from "./official-heroes";
import "./supplier-mobile-pair-test.css";

interface LayoutProps {
  className?: string;
  slug: string;
  title: string;
  eyebrow: string;
  countLabel: string;
  backTo: string;
  backLabel: string;
  search: string;
  onSearchChange: (value: string) => void;
  searchLabel: string;
  searchPlaceholder: string;
  children: ReactNode;
}

export function SupplierCategoryLayout({
  className, slug, title, eyebrow, countLabel, backTo, backLabel,
  search, onSearchChange, searchLabel, searchPlaceholder, children,
}: LayoutProps) {
  const navigate = useNavigate();
  const presentation = getSupplierCategoryPresentation(slug);
  const style = presentation?.heroSize ? {
    "--supplier-hero-width": presentation.heroSize[0],
    "--supplier-hero-height": presentation.heroSize[1],
    ...(presentation.heroCopyCompactShift !== undefined ? { "--supplier-hero-copy-compact-transform": `translateY(${presentation.heroCopyCompactShift}px)` } : {}),
    ...(presentation.heroCopyDesktopShift !== undefined ? { "--supplier-hero-copy-transform": `translateY(${presentation.heroCopyDesktopShift}px)` } : {}),
    ...(presentation.productFit ? {
      "--supplier-product-height-extra": `${presentation.productFit.extraHeight}px`,
      "--supplier-product-bottom": `${presentation.productFit.bottom}px`,
      "--supplier-caption-gap": `${presentation.productFit.captionGap}px`,
    } : {}),
  } as CSSProperties : undefined;
  const words = title.split(" ");
  const highlight = words.pop();

  return (
    <div className={["importadoras-nicho supplier-pilot supplier-pilot-mobile-pair-test suppliers-official", className].filter(Boolean).join(" ")} style={style} data-category={slug}>
      <header className="importadoras-nicho-header">
        <button type="button" onClick={() => navigate(backTo)} className="importadoras-nicho-back" aria-label={backLabel}>
          <ArrowLeft size={23} />
        </button>
        <div className="importadoras-nicho-heading">
          <p className="importadoras-nicho-eyebrow">{eyebrow}</p>
          <h1>{words.length > 0 && `${words.join(" ")} `}<span>{highlight}</span></h1>
          <p className="importadoras-nicho-count" aria-live="polite">{countLabel}</p>
        </div>
        {presentation && <SupplierCategoryHero image={officialSupplierHeroes[slug] ?? presentation.hero} preload={presentation.preloadHero} />}
      </header>
      <div className="importadoras-nicho-search">
        <Search size={22} aria-hidden="true" />
        <input type="search" aria-label={searchLabel} placeholder={searchPlaceholder} value={search} onChange={event => onSearchChange(event.target.value)} />
      </div>
      {children}
    </div>
  );
}

type SupplierCategoryRecord = CategoryCardSupplier & { isNew?: boolean };

interface GridProps<T extends SupplierCategoryRecord> {
  slug: string;
  title: string;
  catalog?: readonly CategoryCardSupplier[];
  suppliers: readonly T[];
  isFavorite: (supplier: T) => boolean;
  onToggleFavorite: (id: number) => void;
  profileBasePath?: string;
}

export function SupplierCategoryGrid<T extends SupplierCategoryRecord>({
  slug, title, catalog, suppliers, isFavorite, onToggleFavorite, profileBasePath,
}: GridProps<T>) {
  const presentations = useMemo(() => createSupplierPresentations(slug, catalog ?? []), [slug, catalog]);
  const tones = distributeSupplierTones(suppliers);
  return (
    <div className="supplier-pilot-results">
      <div className="supplier-pilot-grid">
        {suppliers.map((supplier, index) => {
          const presentation = presentations.get(supplier.id);
          if (!presentation?.illustration) return null;
          return (
            <CategorySupplierCard
              key={supplier.id}
              officialIndex={index}
              supplier={supplier}
              category={title}
              tone={tones.get(supplier.id) ?? presentation.tone}
              illustration={presentation.illustration}
              isFavorite={isFavorite(supplier)}
              isNew={supplier.isNew ?? false}
              onToggleFavorite={onToggleFavorite}
              profileBasePath={profileBasePath}
            />
          );
        })}
      </div>
    </div>
  );
}
