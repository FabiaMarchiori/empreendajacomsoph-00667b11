import { supplierCategories } from "@/lib/supplierCategories";
import type { Database } from "@/integrations/supabase/types";

export type Supplier = Pick<Database["public"]["Tables"]["fornecedores"]["Row"], "id" | "nome_loja" | "codigo_fornecedor" | "categoria" | "Instagram_url" | "logo_url" | "mockup_url"> & { categorias_adicionais?: string[] };
const productionOrigins = new Set([
  "https://app.empreendajacomsoph.com.br",
  "https://appempreendajacomsoph.netlify.app",
]);

export function supplierMediaWritesEnabled(flag: unknown, origin: string) {
  return flag === "true" && productionOrigins.has(origin);
}

const normalize = (value: string | null) => (value ?? "").trim().toLowerCase();
export const searchText = (value: string | null) => normalize(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function categoryKey(value: string | null) {
  return searchText(value).replace(/\s+/g, " ").trim();
}
export function categoryOptions(rows: Supplier[]) {
  const options = new Map<string, string>();
  for (const name of rows.flatMap(supplierCategories)) {
    const key = categoryKey(name);
    if (!key) continue;
    const label = name.trim().replace(/\s+/g, " ").toLocaleUpperCase("pt-BR");
    const previous = options.get(key);
    // Prefer the accented spelling when otherwise equivalent.
    if (!previous || label.normalize("NFD").length - label.length > previous.normalize("NFD").length - previous.length) options.set(key, label);
  }
  return [...options].map(([value,label]) => ({value,label})).sort((a,b)=>a.label.localeCompare(b.label,"pt-BR"));
}
export function linkedSuppliers(rows: Supplier[], selected: Supplier): Supplier[] {
  const code = normalize(selected.codigo_fornecedor);
  const name = normalize(selected.nome_loja);
  if (!code || !name) return [selected];
  const matches = rows.filter(row => normalize(row.codigo_fornecedor) === code);
  const names = new Set(matches.map(row => normalize(row.nome_loja)));
  const profiles = new Set(matches.map(row => normalize(row.Instagram_url).replace(/\/$/, "")).filter(Boolean));
  return names.size === 1 && names.has(name) && profiles.size <= 1 ? matches : [selected];
}
