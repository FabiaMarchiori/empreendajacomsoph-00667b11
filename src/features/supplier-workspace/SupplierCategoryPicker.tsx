import { ListFilter } from "lucide-react";
import { BAGS_CATEGORY, isRetiredSupplierCategory, supplierCategorySlug } from "@/lib/supplierCategories";

const bagsSlug = supplierCategorySlug(BAGS_CATEGORY);
const displayCategory = (name: string) => supplierCategorySlug(name) === bagsSlug ? "Bolsas, Mochilas e Malas" : name;

export function SupplierCategoryPicker({ options, selected, onChange, disabled }: {
  options: string[];
  selected: string[];
  onChange: (labels: string[]) => void;
  disabled?: boolean;
}) {
  const choices = new Map<string, string>();
  for (const label of [...options, ...selected]) {
    const slug = supplierCategorySlug(label);
    if (slug && !isRetiredSupplierCategory(label) && !choices.has(slug)) choices.set(slug, label);
  }
  const sortedChoices = [...choices].sort(([, a], [, b]) => displayCategory(a).localeCompare(displayCategory(b), "pt-BR"));
  return <fieldset className="sw-category-picker" disabled={disabled}>
    <legend>Categorias</legend>
    <details>
      <summary className="sw-action" data-tone="blue"><ListFilter size={16} aria-hidden="true"/>{selected.length ? selected.map(displayCategory).join(" · ") : "Selecione as categorias"}</summary>
      <div className="sw-category-choices">
        {sortedChoices.map(([key, label]) => {
          const checked = selected.some(value => supplierCategorySlug(value) === key);
          return <label key={key}>
            <input type="checkbox" checked={checked} onChange={() => onChange(checked
              ? selected.filter(value => supplierCategorySlug(value) !== key)
              : [...selected, label])}/>
            {displayCategory(label)}
          </label>;
        })}
      </div>
    </details>
  </fieldset>;
}
