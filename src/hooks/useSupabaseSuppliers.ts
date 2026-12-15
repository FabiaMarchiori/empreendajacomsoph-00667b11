import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRecentRecords } from "@/hooks/useRecentRecords";
import { supplierCategories, supplierCategorySlug } from "@/lib/supplierCategories";
import { isRecent } from "@/lib/novidades";

export interface SupabaseSupplier {
  id: number;
  nome_loja: string;
  categoria: string;
  categorySlug: string;
  categorias?: string[];
  Whatsapp: string | null;
  Instagram_url: string | null;
  Endereco: string | null;
  logo_url: string | null;
  mockup_url: string | null;
  codigo_fornecedor: string | null;
  created_at: string | null;
  isNew: boolean;
}

export function useSupabaseSuppliers(categorySlug?: string) {
  const { user } = useAuth();
  const result = useQuery({
    queryKey: ["supabase-suppliers", categorySlug, user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const query = supabase
        .from("fornecedores")
        .select("*")
        .not("nome_loja", "is", null)
        .order("nome_loja");

      const { data, error } = await query;
      if (error) throw error;

      return (data ?? []).flatMap((s): SupabaseSupplier[] => {
        const categorias = supplierCategories(s);
        const categoria = categorySlug ? categorias.find(name => supplierCategorySlug(name) === categorySlug) : categorias[0];
        if (categorySlug && !categoria) return [];
        return [{
          id: s.id,
          nome_loja: s.nome_loja || "Sem nome",
          categoria: categoria ?? "",
          categorySlug: supplierCategorySlug(categoria ?? ""),
          categorias,
          Whatsapp: s.Whatsapp,
          Instagram_url: s.Instagram_url,
          Endereco: s.Endereco,
          logo_url: s.logo_url,
          mockup_url: s.mockup_url,
          codigo_fornecedor: s.codigo_fornecedor ?? null,
          created_at: s.created_at ?? null,
          isNew: isRecent(s.created_at),
        }];
      });
    },
  });
  const data = useRecentRecords(result.data);
  return { ...result, data };
}

export function useSupabaseSupplierById(id: string | number | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["supabase-supplier", id, user?.id],
    enabled: Boolean(id && user),
    queryFn: async () => {
      const numId = typeof id === "string" ? parseInt(id, 10) : id;
      const { data, error } = await supabase
        .from("fornecedores")
        .select("*")
        .eq("id", numId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}
