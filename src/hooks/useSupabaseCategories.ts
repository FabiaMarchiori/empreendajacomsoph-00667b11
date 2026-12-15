import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRecentRecords } from "@/hooks/useRecentRecords";
import { isRecent } from "@/lib/novidades";
import { supplierCategories, supplierCategorySlug } from "@/lib/supplierCategories";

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

export function useSupabaseCategories() {
  const { user } = useAuth();
  const result = useQuery({
    queryKey: ["supabase-categories", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      // Fetch categories
      const { data: cats, error: catError } = await supabase
        .from("categorias")
        .select("*")
        .order("categoria");

      if (catError) throw catError;

      // Fetch ALL supplier rows to count per category accurately
      const { data: suppliers, error: supError } = await supabase
        .from("fornecedores")
        .select("categoria, categorias_adicionais")
        .not("nome_loja", "is", null);

      if (supError) throw supError;

      // Count suppliers per category
      const countMap: Record<string, number> = {};
      (suppliers || []).forEach((s) => {
        for (const name of supplierCategories(s)) {
          const slug = supplierCategorySlug(name);
          countMap[slug] = (countMap[slug] || 0) + 1;
        }
      });

      return (cats || []).map((c) => ({
        id: c.id,
        categoria: c.categoria,
        imagem_url: c.imagem_url,
        slug: supplierCategorySlug(c.categoria),
        count: countMap[supplierCategorySlug(c.categoria)] || 0,
        isNew: isRecent(c.created_at),
        created_at: c.created_at,
      })).filter((category) => !temporarilyHiddenCategorySlugs.has(category.slug)) as SupabaseCategory[];
    },
  });
  const data = useRecentRecords(result.data);
  return { ...result, data };
}
