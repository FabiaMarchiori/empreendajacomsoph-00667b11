import { ListFilter } from "lucide-react";
import { supplierCategorySlug } from "@/lib/supplierCategories";

export function SupplierCategoryPicker({ options, selected, onChange, disabled }: {
  options: string[];
  selected: string[];
  onChange: (labels: string[]) => void;
  disabled?: boolean;
}) {
  const choices = [...new Map([...options, ...selected].filter(Boolean).map(label => [supplierCategorySlug(label), label])).values()];
  return <fieldset className="sw-category-picker" disabled={disabled}>
    <legend>Categorias</legend>
    <details>
      <summary className="sw-action" data-tone="blue"><ListFilter size={16} aria-hidden="true"/>{selected.length ? selected.join(" · ") : "Selecione as categorias"}</summary>
      <div className="sw-category-choices">
        {choices.map(label => {
          const key = supplierCategorySlug(label);
          const checked = selected.some(value => supplierCategorySlug(value) === key);
          return <label key={key}>
            <input type="checkbox" checked={checked} onChange={() => onChange(checked
              ? selected.filter(value => supplierCategorySlug(value) !== key)
              : [...selected, label])}/>
            {label}
          </label>;
        })}
      </div>
    </details>
  </fieldset>;
}
