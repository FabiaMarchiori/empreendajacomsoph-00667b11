export const catalogColumns = ["nome_loja", "Whatsapp", "Endereco", "Instagram_url", "categoria", "logo_url", "mockup_url", "codigo_fornecedor"] as const;
export type CatalogField = typeof catalogColumns[number];
export type CatalogRecord = Record<CatalogField, string> & { categorias_adicionais?: string[] };
export const fieldLabels: Record<CatalogField, string> = {
  nome_loja: "Nome da loja", Whatsapp: "WhatsApp", Endereco: "Endereço", Instagram_url: "Instagram",
  categoria: "Categoria", logo_url: "Logotipo", mockup_url: "Mockup", codigo_fornecedor: "Código",
};
export const commercialFields = ["nome_loja", "Whatsapp", "Endereco", "Instagram_url", "categoria"] as const;
export const statuses = {
  pending: "Pendente", preparing: "Em preparação", incomplete: "Incompleto",
  duplicate: "Em revisão de duplicidade", confirmed: "Duplicado confirmado",
  approved: "Aprovado", published: "Publicado", discarded: "Descartado",
} as const;
export type Draft = CatalogRecord & {
  id: string;
  status: keyof typeof statuses;
  version: number;
  source: string;
  source_location: string;
  source_batch?: string | null;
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
  source_batch?: string | null;
};
export type ImportedContact = Partial<CatalogRecord> & { Instagram_url: string; location: string };
export const requiredFields = catalogColumns.filter(field => field !== "codigo_fornecedor");

export function missingDraftFields(row: Draft) {
  const hasException = Boolean(row.exception_reason?.trim());
  return requiredFields.filter(field =>
    !row[field]?.trim() && !(hasException && (field === "Whatsapp" || field === "Endereco"))
  );
}

export function draftStage(row: Draft) {
  switch (row.status) {
    case "confirmed":
    case "duplicate":
      return "duplicate";
    case "approved":
    case "published":
    case "discarded":
      return row.status;
    default:
      return missingDraftFields(row).length ? "queue" : "finished";
  }
}

const reserved = new Set(["accounts", "about", "api", "challenge", "developer", "direct", "directory", "explore", "legal", "p", "reel", "reels", "share", "stories", "tv", "web"]);

export type ImportTotals = {
  imported: number;
  new: number;
  catalog: number;
  between_files: number;
  drafts: number;
  possible: number;
  skipped?: number;
  editorial?: number;
};

export type ImportResult = { ids: string[]; totals: ImportTotals };

export function instagramHandle(value: string): string | null {
  const input = value.trim().toLowerCase();
  const profile = /^(?:https?:\/\/)?(?:(?:www|m)\.)?instagram\.com\/([a-z0-9_.]+)\/*(?:[?#].*)?$/.exec(input);
  const handle = profile?.[1] ?? input.replace(/^@/, "");
  return /^[a-z0-9_](?:[a-z0-9_.]{0,28}[a-z0-9_])?$/.test(handle) && !handle.includes("..") && !reserved.has(handle) ? handle : null;
}
export const instagramURL = (value: string) => {
  const handle = instagramHandle(value);
  return handle ? `https://www.instagram.com/${handle}/` : null;
};
export function extractedProfiles(value: string): string[] {
  const entries = [...value.matchAll(/(?<![\p{L}\p{N}_.@/%:-])(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/[^\s<>()[\]{}"']+|(?:^|[^\p{L}\p{N}_.+%#-])(@[a-z0-9_.]{1,30})(?![a-z0-9_.])/giu)];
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
