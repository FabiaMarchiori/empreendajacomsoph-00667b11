import type { SupabaseSupplier } from "@/hooks/useSupabaseSuppliers";
import { createSupplierPresentations, distributeSupplierTones, getSupplierCategoryPresentation } from "./category-presentation";

// Resolve artwork against the complete category, never against a search or saved subset.
export function createDirectoryPresentations(catalog: SupabaseSupplier[]) {
  const groups = new Map<string, SupabaseSupplier[]>();
  for (const supplier of catalog) {
    const group = groups.get(supplier.categorySlug) ?? [];
    group.push(supplier);
    groups.set(supplier.categorySlug, group);
  }
  const result = new Map<number, ReturnType<typeof createSupplierPresentations> extends Map<number, infer T> ? T : never>();
  for (const [slug, suppliers] of groups) {
    if (!getSupplierCategoryPresentation(slug)) continue;
    const ordered = [...suppliers].sort((a, b) => a.nome_loja.localeCompare(b.nome_loja, "pt-BR", { numeric: true }) || a.id - b.id);
    const tones = distributeSupplierTones(ordered);
    for (const [id, presentation] of createSupplierPresentations(slug, suppliers)) {
      result.set(id, { ...presentation, tone: tones.get(id) ?? presentation.tone });
    }
  }
  return result;
}

