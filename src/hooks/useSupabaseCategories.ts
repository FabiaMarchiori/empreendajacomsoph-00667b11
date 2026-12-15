import { useMemo } from "react";
import { useSupplierCatalog } from "./useSupabaseSuppliers";
import { supplierListCache } from "./supplier-list-query";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRecentRecords } from "@/hooks/useRecentRecords";
import { supplierCategorySlug } from "@/lib/supplierCategories";

export interface SupabaseCategory {
  id: number;
  categoria: string;
  imagem_url: string | null;
  slug: string;
  count: number;
  isNew: boolean;
  created_at: string | null;
}

// Temporarily hide only these category listings; supplier records and direct access remain intact.
// Remove a slug here to restore its category when the catalog grows.
const temporarilyHiddenCategorySlugs = new Set([
  "expositores-oculos-e-acessorios",
  "fantasias-festas",
  "flores-artificiais",
  "pedras-naturais",
  "guarda-chuvas-e-sombrinhas",
  "pet-shop",
  "produtos-shopee",
]);

export function useSupabaseCategories(enabled = true) {
  const { user } = useAuth();
  const catalog = useSupplierCatalog();
  const categories = useQuery({
    queryKey: ["supabase-categories", user?.id],
    enabled: enabled && Boolean(user),
    ...supplierListCache,
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase.from("categorias")
        .select("id,categoria,imagem_url,created_at")
        .order("categoria").abortSignal(signal);
      if (error) throw error;
      return data ?? [];
    },
  });
  const selection = useMemo(() => {
    if (!catalog.data || !categories.data) return undefined;
    const counts = new Map<string, number>();
    for (const supplier of catalog.data) {
      for (const name of supplier.categorias) {
        const slug = supplierCategorySlug(name);
        counts.set(slug, (counts.get(slug) ?? 0) + 1);
      }
    }
    return categories.data.flatMap(category => {
      const slug = supplierCategorySlug(category.categoria);
      return temporarilyHiddenCategorySlugs.has(slug) ? [] : [{ ...category, slug, count: counts.get(slug) ?? 0 }];
    });
  }, [catalog.data, categories.data]);
  const data: SupabaseCategory[] | undefined = useRecentRecords(selection);
  const error = categories.error ?? catalog.error;
  return {
    data,
    error,
    isLoading: categories.isLoading || catalog.isLoading,
    isSuccess: categories.isSuccess && catalog.isSuccess,
  };
}
