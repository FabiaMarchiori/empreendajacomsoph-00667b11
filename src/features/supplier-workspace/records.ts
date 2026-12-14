export const catalogColumns = ["nome_loja", "Whatsapp", "Endereco", "Instagram_url", "categoria", "logo_url", "mockup_url", "codigo_fornecedor"] as const;
export type CatalogField = typeof catalogColumns[number];
export type CatalogRecord = Record<CatalogField, string>;
export const fieldLabels: Record<CatalogField, string> = {
  nome_loja: "Nome da loja", Whatsapp: "WhatsApp", Endereco: "Endereço", Instagram_url: "Instagram",
  categoria: "Categoria", logo_url: "Logotipo", mockup_url: "Mockup", codigo_fornecedor: "Código",
};
export const commercialFields = ["nome_loja", "Whatsapp", "Endereco", "Instagram_url", "categoria"] as const;
export const statuses = {
  pending: "Pendente", preparing: "Em preparação", incomplete: "Incompleto",
  duplicate: "Possível duplicidade", confirmed: "Duplicado confirmado",
  approved: "Aprovado", published: "Publicado", discarded: "Descartado",
} as const;
export type Draft = CatalogRecord & {
  id: string;
  status: keyof typeof statuses;
  version: number;
  source: string;
  source_location: string;
  source_notes: string;
  website: string;
  exception_reason: string;
  published_id: number | null;
  created_at: string;
  approved_at: string | null;
  published_at: string | null;
};
export type Candidate = {
  key: string;
  fields: string[];
  exact: boolean;
  source: string;
  record: Partial<CatalogRecord>;
};
export type ImportedContact = Partial<CatalogRecord> & { Instagram_url: string; location: string };
export const requiredFields = catalogColumns.filter(field => field !== "codigo_fornecedor");
const reserved = new Set(["accounts", "about", "api", "challenge", "developer", "direct", "directory", "explore", "legal", "p", "reel", "reels", "share", "stories", "tv", "web"]);

export function instagramHandle(value: string): string | null {
  const input = value.trim().replace(/^@/, "");
  let handle = input;
  if (/^(https?:\/\/)?(?:www\.|m\.)?instagram\.com\//i.test(input)) {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length !== 1) return null;
    handle = parts[0];
  }
  handle = handle.toLowerCase();
  return /^[a-z0-9_](?:[a-z0-9_.]{0,28}[a-z0-9_])?$/.test(handle) && !handle.includes("..") && !reserved.has(handle) ? handle : null;
}
export const instagramURL = (value: string) => {
  const handle = instagramHandle(value);
  return handle ? `https://www.instagram.com/${handle}/` : null;
};
export function extractedProfiles(value: string): string[] {
  const entries = [...value.matchAll(/(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/[^\s<>()[\]{}"']+|(?:^|[^\p{L}\p{N}_.+%#-])(@[a-z0-9_.]{1,30})(?![a-z0-9_.])/giu)];
  return [...new Set(entries.flatMap(entry => {
    const url = instagramURL((entry[1] ?? entry[0]).replace(/[.,;:!?]+$/, ""));
    return url ? [url] : [];
  }))];
}
export const normalize = (value: string | null | undefined) => (value ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim().replace(/\s+/g, " ");
export function urlForResearch(value: string) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
