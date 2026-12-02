import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cleanCategory, isRecent } from "@/lib/novidades";

export interface SupabaseCategory {
  id: number;
  categoria: string;
  imagem_url: string | null;
  slug: string;
  count: number;
  isNew: boolean;
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function useSupabaseCategories() {
  return useQuery({
    queryKey: ["supabase-categories"],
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
        .select("categoria, created_at")
        .not("nome_loja", "is", null);

      if (supError) throw supError;

      // Count suppliers per category
      const countMap: Record<string, number> = {};
      (suppliers || []).forEach((s: any) => {
        const cat = cleanCategory(s.categoria);
        countMap[cat] = (countMap[cat] || 0) + 1;
      });

      return (cats || []).map((c) => ({
        id: c.id,
        categoria: c.categoria,
        imagem_url: c.imagem_url,
        slug: toSlug(c.categoria),
        count: countMap[cleanCategory(c.categoria)] || 0,
        isNew: isRecent(c.created_at),
      })) as SupabaseCategory[];
    },
  });
}
