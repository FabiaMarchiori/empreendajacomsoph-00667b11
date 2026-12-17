import { cleanCategory } from "@/lib/novidades";

export type SupplierCategories = { categoria?: string | null; categorias_adicionais?: string[] | null };
export const BAGS_CATEGORY = "BOLSAS, MOCHILAS E MALAS";
export function supplierCategorySlug(name: string) {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
}

export const isRetiredSupplierCategory = (name: string) => supplierCategorySlug(name) === "moda-em-serrana";

export function supplierCategories({ categoria, categorias_adicionais }: SupplierCategories) {
  const categories = new Map<string, string>();
  for (const name of [categoria, ...(categorias_adicionais ?? [])]) {
    const label = cleanCategory(name);
    const key = supplierCategorySlug(label);
    if (key && !categories.has(key)) categories.set(key, label);
  }
  return [...categories.values()];
}

export function categorySelection(labels: string[], current?: string | null) {
  const [primary = "", ...categorias_adicionais] = labels;
  const categoria = current && supplierCategorySlug(current) === supplierCategorySlug(primary) ? current : primary;
  return { categoria, categorias_adicionais };
}
