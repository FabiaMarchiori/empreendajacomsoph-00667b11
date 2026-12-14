import { useState } from "react";
import { Upload } from "lucide-react";
import { readSupplierFile } from "./files";
import { extractedProfiles, instagramURL } from "./records";
import type { Draft, ImportedContact } from "./records";

type Batch = { id: string; name: string; category: string; contacts: ImportedContact[]; excluded: string[]; pages: number; progress: string; note: string };

const contactKey = (contact: ImportedContact) => contact.Instagram_url || contact.location;

export function ImportSuppliers({ categories, catalog, drafts, onImport, busy }: {
  categories: string[];
  catalog: Set<string>;
  drafts: Draft[];
  onImport: (rows: object[]) => Promise<boolean>;
  busy: boolean;
}) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [pasted, setPasted] = useState("");
  const [reading, setReading] = useState(false);
  const imported = new Set(drafts.map(draft => draft.Instagram_url));
  const frequencies = new Map<string, number>();
  for (const { contacts } of batches) for (const item of contacts) if (item.Instagram_url) frequencies.set(item.Instagram_url, (frequencies.get(item.Instagram_url) ?? 0) + 1);
  function patch(id: string, update: Partial<Batch>) {
    setBatches(current => current.map(batch => batch.id === id ? { ...batch, ...update } : batch));
  }
  function empty(name: string): Batch {
    return { id: crypto.randomUUID(), name, category: "", contacts: [], excluded: [], pages: 0, progress: "", note: "" };
  }
  async function files(input: File[]) {
    if (reading || busy) return;
    setReading(true);
    const next = input.map(file => ({ ...empty(file.name), progress: "Aguardando leitura" }));
    setBatches(current => [...current, ...next]);
    try {
      for (const [index, file] of input.entries()) {
        const id = next[index].id;
        try {
          patch(id, { progress: "Lendo…" });
          const parsed = await readSupplierFile(file, (done, total) => patch(id, { progress: `Lendo ${done}/${total}` }));
          patch(id, { ...parsed, progress: "Concluído" });
        } catch (error) { patch(id, { progress: "Erro", note: error instanceof Error ? error.message : "Arquivo inválido." }); }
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
  const rows = batches.flatMap(batch => {
    const seen = new Set<string>();
    return batch.contacts.flatMap(contact => {
      const key = contactKey(contact);
      if (!batch.category || batch.excluded.includes(key) || seen.has(key)) return [];
      seen.add(key);
      return [{ ...contact, categoria: batch.category, source: batch.name, source_location: contact.location }];
    });
  });
  return <section className="sw-import">
    <label className="smw-drop" onDragOver={event => event.preventDefault()} onDrop={event => {
      event.preventDefault(); void files(Array.from(event.dataTransfer.files));
    }}><Upload size={21}/> Selecione ou arraste PDFs, Excel ou CSV
      <input type="file" multiple accept=".pdf,.xlsx,.csv" disabled={reading || busy} onChange={event => {
        void files(Array.from(event.target.files ?? [])); event.target.value = "";
      }}/></label>
    <label>Lista de perfis<textarea value={pasted} placeholder="@loja ou https://www.instagram.com/loja/" onChange={event => setPasted(event.target.value)} maxLength={100000}/></label>
    <button type="button" disabled={!pasted.trim() || reading || busy} onClick={pasteList}>Ler lista colada</button>
    {batches.map(batch => <section className="sw-batch" key={batch.id}>
      <div className="sw-line"><strong>{batch.name}</strong><button type="button" disabled={reading || busy} onClick={() => setBatches(current => current.filter(item => item.id !== batch.id))}>Remover arquivo</button></div>
      <p role="status">{batch.progress} · {batch.contacts.length} ocorrências {batch.pages ? `· ${batch.pages} páginas ou abas` : ""}</p>
      {batch.note && <p>{batch.note}</p>}
      {batch.contacts.length > 0 && <>
        <label>Categoria do arquivo<input list="sw-categories" value={batch.category} onChange={event => patch(batch.id, { category: event.target.value })}/></label>
        <p>Desmarque perfis editoriais antes de confirmar a importação.</p>
        <div className="sw-profiles">{Array.from(new Map(batch.contacts.map(contact => [contactKey(contact), contact])).values()).map(contact => {
          const key = contactKey(contact);
          const found = contact.Instagram_url && (catalog.has(contact.Instagram_url) || imported.has(contact.Instagram_url) || (frequencies.get(contact.Instagram_url) ?? 0) > 1);
          return <label key={key}><input type="checkbox" checked={!batch.excluded.includes(key)} onChange={event => patch(batch.id, {
            excluded: event.target.checked ? batch.excluded.filter(url => url !== key) : [...batch.excluded, key],
          })}/> {contact.Instagram_url || contact.nome_loja} · {contact.location} {found && <strong>· Possível duplicidade</strong>}</label>;
        })}</div>
      </>}
    </section>)}
    <datalist id="sw-categories">{categories.map(category => <option key={category} value={category}/>)}</datalist>
    {batches.length > 0 && <button className="sw-primary" type="button" disabled={busy || reading || !rows.length || batches.some(batch => batch.contacts.length > 0 && !batch.category.trim())} onClick={async () => {
      if (await onImport(rows)) setBatches([]);
    }}>Importar {rows.length} registros selecionados</button>}
  </section>;
}
