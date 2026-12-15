import { supabase } from "@/integrations/supabase/client";

const pageSize = 500;
const listFields = "id,nome_loja,categoria,categorias_adicionais,Whatsapp,Instagram_url,Endereco,logo_url,codigo_fornecedor,created_at";

export const supplierListCache = {
  staleTime: 60_000,
  gcTime: 10 * 60_000,
};

export async function readSupplierList(signal: AbortSignal, category?: string) {
  let offset = 0;
  const rows = new Map<number, Awaited<ReturnType<typeof readPage>>[number]>();
  function readPage() {
    const query = supabase.from("fornecedores").select(listFields).not("nome_loja", "is", null);
    if (category) query.or(`categoria.eq."${category}",categorias_adicionais.cs.{"${category}"}`);
    return query.order("nome_loja").order("id").range(offset, offset + pageSize - 1).abortSignal(signal).then(({ data, error }) => {
      if (error) throw error;
      return data ?? [];
    });
  }

  for (;;) {
    const page = await readPage();
    for (const row of page) rows.set(row.id, row);
    if (page.length < pageSize) return [...rows.values()];
    offset += pageSize;
  }
}
