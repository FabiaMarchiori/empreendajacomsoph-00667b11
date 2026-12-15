import { useState } from "react";
import { transferBags } from "./api";
import { BagsTransferPanel, BagsUploadButton } from "./BagsTransferPanel";

export function OfficialBagsTransfer({ onRestored }: { onRestored: () => void }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function restore(file: File) {
    setBusy(true);
    setError("");
    setStatus("Conferindo o arquivo e copiando as imagens para os rascunhos…");
    try {
      const result = await transferBags(file);
      onRestored();
      setStatus(`${result.queued} em preparação · ${result.duplicates} duplicados (${result.catalog} no catálogo oficial) · ${result.already} já transferidos${result.possible ? ` · ${result.possible} ainda exigem revisão` : ""}.`);
    } catch (failure) {
      setStatus("");
      setError(failure instanceof Error ? failure.message : "Não foi possível transferir o arquivo.");
    } finally {
      setBusy(false);
    }
  }

  return <BagsTransferPanel>
    <BagsUploadButton busy={busy} onFile={file => void restore(file)}/>
    <p>Selecione o arquivo JSON baixado no Preview #44. Os cadastros ficam na área de rascunhos até a publicação manual.</p>
    {status && <p role="status">{status}</p>}
    {error && <p role="alert">{error}</p>}
  </BagsTransferPanel>;
}
