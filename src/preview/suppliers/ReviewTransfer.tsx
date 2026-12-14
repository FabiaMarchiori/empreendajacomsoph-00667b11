import { useState, type ChangeEvent } from "react";
import type { Draft } from "@/features/supplier-workspace/records";
import { isReviewSource, mergeReview, privateReview, read, validateTransfer } from "./data";
import { imageBlob, restoreDraftImages } from "./media";

type Transfer = { version: 1; drafts: Draft[]; images: Record<string, string> };
const prefix = "supplier-draft-images/";
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const dataUrlPrefix = "data:image/webp;base64,";

function draftImagePaths(drafts: Draft[]) {
  const keys = new Set<string>();
  for (const row of drafts) {
    if (!uuid.test(row.id) || !Number.isInteger(row.version) || row.version < 0) {
      throw new Error("O arquivo contém um rascunho inválido.");
    }
    for (const [kind, path] of [["logo", row.logo_url], ["mockup", row.mockup_url]] as const) {
      if (!path) continue;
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

function encode(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível copiar uma imagem do rascunho."));
    reader.readAsDataURL(blob);
  });
}

export function ReviewTransfer() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(() => {
    const moved = privateReview && sessionStorage.getItem("supplier-review-transfer-count");
    return moved ? `${moved} rascunho(s) reaproveitado(s), com seus campos e imagens salvas.` : "";
  });

  async function download() {
    setBusy(true);
    setStatus("");
    try {
      const drafts = read().drafts.filter(row => isReviewSource(row.source));
      if (!drafts.length) throw new Error("Este navegador não tem rascunhos importados de Lista--Bolsas--RF.pdf.");
      const images: Transfer["images"] = {};
      for (const key of draftImagePaths(drafts)) {
        const blob = await imageBlob(key);
        if (!blob) throw new Error("Uma imagem não pôde ser recuperada. Os rascunhos continuam neste navegador.");
        images[key] = await encode(blob);
      }
      const transfer: Transfer = { version: 1, drafts, images };
      const href = URL.createObjectURL(new Blob([JSON.stringify(transfer)], { type: "application/json" }));
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.download = "Rascunhos-Bolsas-PR44.json";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
      setStatus("Arquivo gerado. Abra o ambiente protegido e selecione Importar rascunhos do Preview #44.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível gerar a transferência.");
    } finally { setBusy(false); }
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setStatus("");
    try {
      if (file.size > 150_000_000) throw new Error("Arquivo de transferência acima de 150 MB.");
      const transfer: Transfer = JSON.parse(await file.text());
      if (transfer.version !== 1 || !Array.isArray(transfer.drafts) || !transfer.images
          || typeof transfer.images !== "object" || transfer.drafts.length > 2_000) {
        throw new Error("Selecione o arquivo de rascunhos baixado do Preview #44.");
      }
      const { previous } = validateTransfer(transfer.drafts);
      if (!previous.size) throw new Error("O arquivo não contém contatos reconhecidos deste lote.");
      const images = new Map<string, Blob>();
      for (const key of draftImagePaths([...previous.values()])) {
        const content = transfer.images[key];
        if (typeof content !== "string" || !content.startsWith(dataUrlPrefix) || content.length > 16_000_050) {
          throw new Error("O arquivo de transferência não contém todas as imagens do lote.");
        }
        const bytes = Uint8Array.from(atob(content.slice(dataUrlPrefix.length)), value => value.charCodeAt(0));
        const fourcc = (offset: number) => String.fromCharCode(...bytes.subarray(offset, offset + 4));
        if (fourcc(0) !== "RIFF" || fourcc(8) !== "WEBP") throw new Error("Uma imagem da transferência não é WebP.");
        images.set(key, new Blob([bytes], { type: "image/webp" }));
      }
      await restoreDraftImages(images);
      const transferred = mergeReview(transfer.drafts);
      sessionStorage.setItem("supplier-review-transfer-count", String(transferred));
      location.reload();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível ler a transferência.");
    } finally { setBusy(false); }
  }

  return <details className="sw-export-menu" open={privateReview}>
    <summary>{privateReview ? "Reaproveitar rascunhos de Bolsas" : "Transferir rascunhos de Bolsas"}</summary>
    <div className="sw-line">
      {privateReview ? <label>
        <span>Importar rascunhos do Preview #44</span>{" "}
        <input type="file" accept=".json,application/json" disabled={busy} onChange={event => void upload(event)}/>
      </label> : <button type="button" disabled={busy} onClick={() => void download()}>Baixar rascunhos de Bolsas</button>}
    </div>
    {privateReview && <p>Use o arquivo baixado no navegador em que trabalhou. Os rascunhos de origem ficam onde estão.</p>}
    {status && <p role="status">{status}</p>}
  </details>;
}
