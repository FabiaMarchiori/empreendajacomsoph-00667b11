import { bagsDrafts, bagsTransferImages, draftStoragePath, readBagsTransfer } from "./bags-transfer";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { exportImage } from "@/components/admin/supplier-image-crop";
import type { ImageDraft, ImageKind } from "@/components/admin/supplier-image-crop";
import type { Candidate, Draft } from "./records";

export type Preferences = { selected: string; search: string; category: string; missing: string; status: string; tab: string };
export type Inspection = { matches: Candidate[]; history: { id: number; action: string; created_at: string }[] };
export const emptyPreferences: Preferences = { selected: "", search: "", category: "", missing: "", status: "", tab: "catalog" };

export async function workspace<T>(action: string, payload: unknown = {}): Promise<T> {
  const { data, error } = await (supabase as unknown as SupabaseClient).rpc("supplier_workspace", { action, payload });
  if (error) {
    if (error.code === "PGRST202") throw new Error("A área de preparação ainda não está disponível neste ambiente.");
    if (action === "import" && (error.code === "57014" || !error.code || /^5\d\d$/.test(error.code))) {
      throw new Error("Não foi possível confirmar a importação. Os arquivos continuam selecionados. Tente novamente.");
    }
    if (action === "save" && error.code === "PT409") {
      throw new Error("Este rascunho foi atualizado em outra sessão. Suas alterações continuam nesta tela. Abra o mesmo rascunho em outra aba e compare as versões antes de refazer a edição na mais recente.");
    }
    if (action === "save" && !error.code && /fetch|network|load failed/i.test(error.message)) {
      throw new Error("A conexão falhou. Suas alterações continuam nesta tela. Quando a conexão voltar, clique em Salvar para tentar novamente.");
    }
    throw new Error(error.message);
  }
  return data as T;
}
export function readWorkspace() {
  return workspace<{ drafts: Draft[]; settings: Preferences | null; categories: string[] }>("load");
}

const privateImages = supabase.storage.from("supplier-draft-images");
const publicImages = supabase.storage.from("supplier-images");
export async function privatePreview(path: string) {
  const { data, error } = await privateImages.createSignedUrl(path, 120);
  if (error) throw error;
  return data.signedUrl;
}
export async function uploadDraftImage(id: string, kind: ImageKind, image: ImageDraft) {
  const blob = await exportImage(image, kind);
  const path = `${id}/${kind}-${crypto.randomUUID()}.webp`;
  const { error } = await privateImages.upload(path, blob, { contentType: "image/webp", upsert: false });
  if (error) throw error;
  return path;
}
export async function publishDrafts(rows: Draft[]) {
  const ids = rows.map(row => row.id);
  const versions = Object.fromEntries(rows.map(row => [row.id, row.version]));
  await workspace("publication_check", { ids, versions });
  for (const draft of rows.filter(row => row.status === "approved")) {
    for (const path of [draft.logo_url, draft.mockup_url]) {
      const target = `workspace/${path}`;
      const { data: existing } = await publicImages.exists(target);
      if (existing) continue;
      const { data, error } = await privateImages.download(path);
      if (error) throw error;
      const { error: uploadError } = await publicImages.upload(target, data, { contentType: "image/webp", upsert: false });
      if (uploadError && !(await publicImages.exists(target)).data) throw uploadError;
    }
  }
  return workspace<{ id: number; code: string }[]>("publish", { ids, versions });
}

type BagsRestore = { ids: string[]; already: number; queued: number; duplicates: number; catalog: number; possible: number };
export async function transferBags(file: File) {
  const transfer = await readBagsTransfer(file);
  const drafts = bagsDrafts(transfer);
  if (!drafts.length || drafts.length > 200) {
    throw new Error("O arquivo deve conter de 1 a 200 contatos de Bolsas.");
  }
  const items = drafts.map(row => {
    const fields = ["id", "nome_loja", "Whatsapp", "Endereco", "Instagram_url", "categoria", "codigo_fornecedor",
      "logo_url", "mockup_url", "website", "source", "source_location", "source_notes", "exception_reason"] as const;
    return Object.fromEntries(fields.map(field => [field, typeof row[field] === "string" ? row[field] : ""]));
  });
  const images = bagsTransferImages(transfer, drafts);
  const { ids } = await workspace<BagsRestore>("restore_bags_check", { items });
  const pending = new Set(ids);
  for (const [key, blob] of images) {
    const path = draftStoragePath(key);
    if (!pending.has(path.split("/")[0])) continue;
    const { error } = await privateImages.upload(path, blob, { contentType: "image/webp", upsert: false });
    if (!error) continue;
    const { data } = await privateImages.download(path);
    if (!data || data.size !== blob.size) throw new Error("Uma imagem não pôde ser copiada para os rascunhos. Tente novamente.");
    const existing = new Uint8Array(await data.arrayBuffer());
    const replacement = new Uint8Array(await blob.arrayBuffer());
    if (!existing.every((byte, index) => byte === replacement[index])) {
      throw new Error("Já existe uma imagem diferente para este rascunho. O arquivo existente foi preservado.");
    }
  }
  return workspace<BagsRestore>("restore_bags", { items });
}
