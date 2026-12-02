import { useSupabaseCategories } from "@/hooks/useSupabaseCategories";
import { useSupabaseSuppliers } from "@/hooks/useSupabaseSuppliers";

/** Live counts of supplier rows and categories added in the last 30 days. */
export function useNovidades() {
  const cats = useSupabaseCategories();
  const sups = useSupabaseSuppliers();
  const newSuppliers = (sups.data ?? []).filter((s) => s.isNew).length;
  const newCategories = (cats.data ?? []).filter((c) => c.isNew).length;
  return {
    newSuppliers,
    newCategories,
    hasNews: cats.isSuccess && sups.isSuccess && (newSuppliers > 0 || newCategories > 0),
    isLoading: cats.isLoading || sups.isLoading,
  };
}
