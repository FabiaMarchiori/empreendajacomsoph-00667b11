import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Upload } from "lucide-react";
import { categorySelection } from "@/lib/supplierCategories";
import { SupplierCategoryPicker } from "./SupplierCategoryPicker";
import { readSupplierFile } from "./files";
import { extractedProfiles, instagramURL } from "./records";
import type { Draft, ImportedContact } from "./records";

const IMPORT_LIMIT = 2000;

type Batch = { id: string; fromFile: boolean; name: string; categories: string[]; contacts: ImportedContact[]; excluded: string[]; pages: number; progress: string; percent?: number; note: string };

const contactKey = (contact: ImportedContact) => contact.Instagram_url || contact.location;

export function ImportSuppliers({ categories, catalog, drafts, onImport, busy, samples }: {
  categories: string[];
  catalog: Set<string>;
  drafts: Draft[];
  onImport: (rows: object[]) => Promise<boolean>;
  busy: boolean;
  samples?: ReactNode;
}) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [pasted, setPasted] = useState("");
  const [reading, setReading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const imported = new Set(drafts.map(draft => draft.Instagram_url));
  const frequencies = new Map<string, number>();
  for (const { contacts } of batches) for (const item of contacts) if (item.Instagram_url) frequencies.set(item.Instagram_url, (frequencies.get(item.Instagram_url) ?? 0) + 1);
  function patch(id: string, update: Partial<Batch>) {
    setBatches(current => current.map(batch => batch.id === id ? { ...batch, ...update } : batch));
  }
  function empty(name: string, fromFile = false): Batch {
    return { id: crypto.randomUUID(), name, fromFile, categories: [], contacts: [], excluded: [], pages: 0, progress: "", note: "" };
  }
  async function files(input: File[]) {
    if (reading || busy || !input.length) return;
    setReading(true);
    const next = input.map(file => ({ ...empty(file.name, true), progress: "Aguardando leitura" }));
    setBatches(current => [...current, ...next]);
    try {
      for (const [index, file] of input.entries()) {
        const id = next[index].id;
        try {
          const isPdf = /\.pdf$/i.test(file.name);
          patch(id, { progress: "Lendo…", percent: isPdf ? 0 : undefined });
          const parsed = await readSupplierFile(file, (done, total) => patch(id, {
            progress: isPdf ? `Lendo páginas ${done}/${total}` : `Lendo ${done}/${total}`,
            percent: isPdf && total > 0 ? Math.floor(done * 100 / total) : undefined,
          }));
          patch(id, { ...parsed, progress: parsed.contacts.length ? "Leitura concluída" : "Nenhum perfil encontrado" });
        } catch (error) { patch(id, { progress: "Erro", percent: undefined, note: error instanceof Error ? error.message : "Arquivo inválido." }); }
      }
    } finally { setReading(false); }
  }
  function pasteList() {
    const contacts = new Set(extractedProfiles(pasted));
    for (const line of pasted.split(/[,;\r\n]/)) {
      if (!line.trim().match(/^@?[a-z0-9_.]+$/i)) continue;
      const url = instagramURL(line);
      if (url) contacts.add(url);
    }
    setBatches(current => [...current, { ...empty("Lista colada"), contacts: Array.from(contacts, Instagram_url => ({ Instagram_url, location: "Texto colado" })), progress: "Concluído" }]);
    setPasted("");
  }
  const reviewed = batches.map(batch => {
    const unique = new Map<string, ImportedContact>();
    for (const contact of batch.contacts) {
      const key = contactKey(contact);
      if (!unique.has(key)) unique.set(key, contact);
    }
    const excluded = new Set(batch.excluded);
    const selected = [...unique].filter(([key]) => !excluded.has(key));
    return { batch, unique, selected, excluded };
  });
  const selectedCount = reviewed.reduce((sum, { selected }) => sum + selected.length, 0);
  const missingCategory = reviewed.some(({ batch, selected }) => selected.length && !batch.categories.length);
  const confirmationHint = reading ? "Aguarde a leitura dos arquivos."
    : missingCategory ? "Selecione pelo menos uma categoria para cada arquivo com perfis marcados."
    : selectedCount > IMPORT_LIMIT ? "Selecione até 2.000 perfis por importação."
    : !selectedCount ? "Selecione os perfis que deseja importar." : "";

  async function confirm() {
    const rows = reviewed.flatMap(({ batch, selected }) => selected.map(([, contact]) => ({
      ...contact, ...categorySelection(batch.categories), source: batch.name, source_location: contact.location, source_batch: batch.fromFile ? batch.id : null,
    })));
    if (await onImport(rows)) setBatches([]);
  }

  return <section className="sw-import">
    <div className="smw-drop sw-file-drop" onDragOver={event => event.preventDefault()} onDrop={event => {
      event.preventDefault(); void files(Array.from(event.dataTransfer.files));
    }}>
      <button type="button" className="sw-action" data-tone="turquoise" disabled={reading || busy} onClick={() => fileInput.current?.click()}>
        <Upload size={17} aria-hidden="true"/> Selecionar arquivos do computador
      </button>
      <small>Arraste ou selecione PDFs de até 100 MB por arquivo, Excel ou CSV.</small>
      <input ref={fileInput} type="file" aria-label="Arquivos para importar" hidden multiple accept=".pdf,.xlsx,.csv" disabled={reading || busy} onChange={event => {
        void files(Array.from(event.target.files ?? [])); event.target.value = "";
      }}/>
    </div>
    {samples && <p className="smw-muted">A comparação de duplicidades usa apenas o catálogo demonstrativo.</p>}
    {samples && <details className="sw-export-menu">
      <summary className="sw-action" data-tone="blue">Arquivos de exemplo</summary>
      {samples}
    </details>}
    <label>Lista de perfis<textarea value={pasted} placeholder="@loja ou https://www.instagram.com/loja/" onChange={event => setPasted(event.target.value)} maxLength={100000}/></label>
    <button type="button" className="sw-action" data-tone="blue" disabled={!pasted.trim() || reading || busy} onClick={pasteList}>Ler lista colada</button>
    {reviewed.map(({ batch, unique, selected, excluded }) => <section className="sw-batch" key={batch.id}>
      <div className="sw-line">
        <h2>{batch.name}</h2>
        <button type="button" className="sw-action" data-tone="coral" disabled={reading || busy} onClick={() => setBatches(current => current.filter(item => item.id !== batch.id))}>Remover arquivo</button>
      </div>
      <p role="status">{batch.progress}{batch.percent !== undefined && ` · ${batch.percent}%`}{batch.pages > 0 && ` · ${batch.pages} páginas ou abas`}</p>
      {batch.percent !== undefined && <progress className="sw-pdf-progress" aria-label={`Leitura de ${batch.name}`} max={100} value={batch.percent} />}
      {batch.note && <p role={batch.progress === "Erro" ? "alert" : undefined}>{batch.note}</p>}
      {unique.size > 0 && <>
        <SupplierCategoryPicker options={categories} selected={batch.categories} disabled={busy}
          onChange={labels => patch(batch.id, { categories: labels })}/>
        <div className="sw-line sw-profile-actions">
          <p role="status">{unique.size} encontrados · {selected.length} selecionados</p>
          <button type="button" className="sw-satin" disabled={busy || selected.length === unique.size} onClick={() => patch(batch.id, { excluded: [] })}>Selecionar todos</button>
          <button type="button" className="sw-action" data-tone="slate" disabled={busy || !selected.length} onClick={() => patch(batch.id, { excluded: [...unique.keys()] })}>Desmarcar todos</button>
        </div>
        <p>Desmarque perfis editoriais antes de confirmar a importação.</p>
        <div className="sw-profiles" role="region" aria-label={`Perfis de ${batch.name}`} tabIndex={0}>
          {[...unique].map(([key, contact]) => {
            const profile = contact.Instagram_url;
            const found = profile && (catalog.has(profile) || imported.has(profile) || (frequencies.get(profile) ?? 0) > 1);
            return <label key={key}><input type="checkbox" checked={!excluded.has(key)} disabled={busy} onChange={event => patch(batch.id, {
              excluded: event.target.checked ? batch.excluded.filter(url => url !== key) : [...batch.excluded, key],
            })}/> {profile || contact.nome_loja} · {contact.location} {found && <strong>· Possível duplicidade</strong>}</label>;
          })}
        </div>
      </>}
    </section>)}
    {batches.length > 0 && <div className="sw-sticky sw-import-actions" role="group" aria-label="Confirmar importação">
      <div aria-live="polite">
        <p>{selectedCount} perfis selecionados</p>
        {confirmationHint && <p id="sw-import-hint">{confirmationHint}</p>}
      </div>
      <button className="sw-primary" type="button" aria-describedby={confirmationHint ? "sw-import-hint" : undefined}
        disabled={busy || Boolean(confirmationHint)} onClick={() => void confirm()}>{busy ? "Importando…" : "Confirmar importação"}</button>
    </div>}
  </section>;
}
