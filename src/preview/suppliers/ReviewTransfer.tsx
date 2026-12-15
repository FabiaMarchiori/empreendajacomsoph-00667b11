import { useState } from "react";
import { BagsDownloadButton, BagsTransferPanel, BagsUploadButton } from "@/features/supplier-workspace/BagsTransferPanel";
import { bagsTransferImages, draftImagePaths, readBagsTransfer, type BagsTransfer } from "@/features/supplier-workspace/bags-transfer";
import { isReviewSource, mergeReview, privateReview, read, validateTransfer } from "./data";
import { imageBlob, restoreDraftImages } from "./media";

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
      const images: BagsTransfer["images"] = {};
      for (const key of draftImagePaths(drafts)) {
        const blob = await imageBlob(key);
        if (!blob) throw new Error("Uma imagem não pôde ser recuperada. Os rascunhos continuam neste navegador.");
        images[key] = await encode(blob);
      }
      const transfer: BagsTransfer = { version: 1, drafts, images };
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

  async function upload(file: File) {
    setBusy(true);
    setStatus("");
    try {
      const transfer = await readBagsTransfer(file);
      const { previous } = validateTransfer(transfer.drafts);
      if (!previous.size) throw new Error("O arquivo não contém contatos reconhecidos deste lote.");
      await restoreDraftImages(bagsTransferImages(transfer, [...previous.values()]));
      const transferred = mergeReview(transfer.drafts);
      sessionStorage.setItem("supplier-review-transfer-count", String(transferred));
      location.reload();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível ler a transferência.");
    } finally { setBusy(false); }
  }

  return <BagsTransferPanel open={privateReview}>
    {privateReview
      ? <BagsUploadButton busy={busy} onFile={file => void upload(file)}/>
      : <BagsDownloadButton busy={busy} onClick={() => void download()}/>}
    {privateReview && <p>Use o arquivo baixado no navegador em que trabalhou. Os rascunhos de origem ficam onde estão.</p>}
    {status && <p role="status">{status}</p>}
  </BagsTransferPanel>;
}
