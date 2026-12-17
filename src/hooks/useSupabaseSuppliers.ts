import { useMemo } from "react";
import { readSupplierList, supplierListCache } from "./supplier-list-query";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRecentRecords } from "@/hooks/useRecentRecords";
import { supplierCategories, supplierCategorySlug } from "@/lib/supplierCategories";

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
  codigo_fornecedor: string | null;
  created_at: string | null;
  isNew: boolean;
}

export function useSupplierCatalog(enabled = true) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["supabase-suppliers", user?.id],
    enabled: enabled && Boolean(user),
    ...supplierListCache,
    queryFn: async ({ signal }) => (await readSupplierList(signal)).map((row) => {
      const categories = supplierCategories(row);
      const category = categories[0] ?? "";
      return {
        ...row,
        nome_loja: row.nome_loja || "Sem nome",
        categoria: category,
        categorySlug: supplierCategorySlug(category),
        categorias: categories,
      };
    }),
  });
}

export function useSupabaseSuppliers(categorySlug?: string) {
  const result = useSupplierCatalog();
  const selection = useMemo(() => {
    if (!categorySlug) return result.data;
    return result.data?.flatMap((row) => {
      const category = row.categorias.find(name => supplierCategorySlug(name) === categorySlug);
      return category ? [{ ...row, categoria: category, categorySlug }] : [];
    });
  }, [result.data, categorySlug]);
  const data: SupabaseSupplier[] | undefined = useRecentRecords(selection);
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
