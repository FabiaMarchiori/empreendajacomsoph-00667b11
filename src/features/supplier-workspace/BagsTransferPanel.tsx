import type { ReactNode } from "react";
import { FolderInput, Download, Upload } from "lucide-react";

export function BagsTransferPanel({ children, open }: { children: ReactNode; open?: boolean }) {
  return <details className="sw-bags-transfer" open={open}>
    <summary className="sw-action sw-transfer-control" data-tone="violet">
      <FolderInput size={16} aria-hidden="true"/> Transferir rascunhos de Bolsas
    </summary>
    <div className="sw-bags-transfer-content">{children}</div>
  </details>;
}

export function BagsDownloadButton({ onClick, busy }: { onClick: () => void; busy: boolean }) {
  return <button type="button" className="sw-action sw-transfer-control" data-tone="turquoise" disabled={busy} onClick={onClick}>
    <Download size={16} aria-hidden="true"/> Baixar rascunhos de Bolsas
  </button>;
}

export function BagsUploadButton({ onFile, busy }: { onFile: (file: File) => void; busy: boolean }) {
  return <label className="sw-action sw-upload sw-transfer-control" data-tone="emerald">
    <Upload size={16} aria-hidden="true"/> Importar rascunhos do Preview #44
    <input className="sr-only" type="file" accept=".json,application/json" disabled={busy} onChange={event => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (file) onFile(file);
    }}/>
  </label>;
}
