import { instagramHandle } from "./records";
import type { Draft } from "./records";

export type BagsTransfer = { version: 1; drafts: Draft[]; images: Record<string, string> };
const prefix = "supplier-draft-images/";
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const dataUrlPrefix = "data:image/webp;base64,";

export function isBagsSource(value: string) {
  return /^lista[- _]+bolsas[- _]+rf(?: \([0-9]+\))?\.pdf$/i.test(value.trim());
}

export function draftImagePaths(drafts: Draft[]) {
  const keys = new Set<string>();
  for (const row of drafts) {
    if (!row || !uuid.test(row.id) || !Number.isInteger(row.version) || row.version < 0) {
      throw new Error("O arquivo contém um rascunho inválido.");
    }
    for (const [kind, path] of [["logo", row.logo_url], ["mockup", row.mockup_url]] as const) {
      if (!path) continue;
      if (typeof path !== "string") throw new Error("Referência de imagem inválida.");
      const [owner, name, extra] = path.split("/");
      if (extra !== undefined || owner !== row.id || !name?.startsWith(kind + "-") || !name.endsWith(".webp")
          || !uuid.test(name.slice(kind.length + 1, -5))) {
        throw new Error("Há uma referência de imagem inválida na transferência.");
      }
      keys.add(prefix + path);
    }
  }
  return keys;
}

export async function readBagsTransfer(file: File): Promise<BagsTransfer> {
  if (file.size > 150_000_000) throw new Error("Arquivo de transferência acima de 150 MB.");
  const transfer = JSON.parse(await file.text()) as BagsTransfer | null;
  if (transfer?.version !== 1 || !Array.isArray(transfer.drafts) || !transfer.images
      || typeof transfer.images !== "object" || transfer.drafts.length > 2_000) {
    throw new Error("Selecione o arquivo de rascunhos baixado do Preview #44.");
  }
  return transfer;
}

export function bagsTransferImages(transfer: BagsTransfer, drafts: Draft[]) {
  const images = new Map<string, Blob>();
  for (const key of draftImagePaths(drafts)) {
    const content = transfer.images[key];
    if (typeof content !== "string" || !content.startsWith(dataUrlPrefix) || content.length > 16_000_050) {
      throw new Error("O arquivo de transferência não contém todas as imagens do lote.");
    }
    const bytes = Uint8Array.from(atob(content.slice(dataUrlPrefix.length)), value => value.charCodeAt(0));
    const fourcc = (offset: number) => String.fromCharCode(...bytes.subarray(offset, offset + 4));
    if (fourcc(0) !== "RIFF" || fourcc(8) !== "WEBP") throw new Error("Uma imagem da transferência não é WebP.");
    images.set(key, new Blob([bytes], { type: "image/webp" }));
  }
  return images;
}

export function bagsDrafts(transfer: BagsTransfer) {
  const profiles = new Set<string>();
  const ids = new Set<string>();
  return transfer.drafts.flatMap(row => {
    if (!row || typeof row.source !== "string" || !isBagsSource(row.source) || typeof row.Instagram_url !== "string") {
      throw new Error("A transferência contém um rascunho fora do lote de Bolsas.");
    }
    const handle = instagramHandle(row.Instagram_url);
    if (handle === "rastrosfemininos") return [];
    if (!handle || !uuid.test(row.id) || ids.has(row.id) || profiles.has(handle)) {
      throw new Error("Há perfis inválidos ou repetidos no arquivo. Nenhum rascunho foi alterado.");
    }
    profiles.add(handle);
    ids.add(row.id);
    return [{ ...row, Instagram_url: `https://www.instagram.com/${handle}/` }];
  });
}

export const draftStoragePath = (key: string) => key.slice(prefix.length);
