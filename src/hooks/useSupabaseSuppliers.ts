import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRecentRecords } from "@/hooks/useRecentRecords";
import { cleanCategory, isRecent } from "@/lib/novidades";

export interface SupabaseSupplier {
  id: number;
  nome_loja: string;
  categoria: string;
  categorySlug: string;
  Whatsapp: string | null;
  Instagram_url: string | null;
  Endereco: string | null;
  logo_url: string | null;
  mockup_url: string | null;
  codigo_fornecedor: string | null;
  created_at: string | null;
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

export function useSupabaseSuppliers(categorySlug?: string) {
  const result = useQuery({
    queryKey: ["supabase-suppliers", categorySlug],
    queryFn: async () => {
      // Query the table directly to get ALL rows (each row = supplier+category pair)
      const query = supabase
        .from("fornecedores")
        .select("*")
        .not("nome_loja", "is", null)
        .order("nome_loja");

      const { data, error } = await query;
      if (error) throw error;

      const mapped = (data || []).map((s) => ({
        id: s.id,
        nome_loja: s.nome_loja || "Sem nome",
        categoria: cleanCategory(s.categoria),
        categorySlug: toSlug(cleanCategory(s.categoria)),
        Whatsapp: s.Whatsapp,
        Instagram_url: s.Instagram_url,
        Endereco: s.Endereco,
        logo_url: s.logo_url,
        mockup_url: s.mockup_url,
        codigo_fornecedor: s.codigo_fornecedor ?? null,
        created_at: s.created_at ?? null,
        isNew: isRecent(s.created_at),
      })) as SupabaseSupplier[];

      if (categorySlug) {
        return mapped.filter((s) => s.categorySlug === categorySlug);
      }
      return mapped;
    },
  });
  const data = useRecentRecords(result.data);
  return { ...result, data };
}

export function useSupabaseSupplierById(id: string | number | undefined) {
  return useQuery({
    queryKey: ["supabase-supplier", id],
    enabled: !!id,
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
