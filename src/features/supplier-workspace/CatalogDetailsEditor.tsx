import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { commercialFields, fieldLabels, instagramURL } from "./records";
import { readWorkspace, workspace } from "./api";

type CommercialFields = Record<typeof commercialFields[number], string | null>;

export function CatalogDetailsEditor({ supplier }: { supplier: CommercialFields & { id: number } }) {
  const client = useQueryClient();
  const [form, setForm] = useState<CommercialFields | null>(null);
  const [expected, setExpected] = useState<CommercialFields | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  if (import.meta.env.VITE_SUPPLIER_WORKSPACE_PUBLISH !== "true") return null;

  async function start() {
    setBusy(true);
    setMessage("");
    try {
      const data = await readWorkspace();
      const fields = { nome_loja: supplier.nome_loja, Whatsapp: supplier.Whatsapp, Endereco: supplier.Endereco,
        Instagram_url: supplier.Instagram_url, categoria: supplier.categoria };
      setExpected(fields);
      setCategories(data.categories);
      setForm(fields);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível abrir a edição.");
    } finally { setBusy(false); }
  }
  async function save() {
    if (!form || !expected || busy || !window.confirm("Salvar os dados comerciais deste registro no catálogo oficial?")) return;
    setBusy(true);
    setMessage("");
    try {
      const fields = { ...form };
      if (fields.Instagram_url && fields.Instagram_url !== expected.Instagram_url) {
        fields.Instagram_url = instagramURL(fields.Instagram_url);
        if (!fields.Instagram_url) throw new Error("Informe um perfil válido do Instagram.");
      }
      await workspace("edit_catalog", { id: supplier.id, expected, fields });
      await Promise.all(["admin-supplier-media", "supabase-suppliers", "supabase-supplier"].map(key => client.invalidateQueries({ queryKey: [key] })));
      setForm(null);
      setMessage("Dados comerciais salvos.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível confirmar o salvamento.");
    } finally { setBusy(false); }
  }
  return <section className="sw-catalog-editor">
    <div className="sw-line">
      {form ? <>
        <button type="button" className="sw-primary" disabled={busy} onClick={() => void save()}>Salvar dados comerciais</button>
        <button type="button" disabled={busy} onClick={() => setForm(null)}>Fechar edição comercial</button>
      </> : <button type="button" disabled={busy} onClick={() => void start()}>Editar dados comerciais</button>}
    </div>
    {message && <p role="status">{message}</p>}
    {form && <div className="sw-form">
      {commercialFields.map(field => <label key={field}>{fieldLabels[field]}
        {field === "categoria" ? <select value={form.categoria ?? ""} disabled={busy}
          onChange={event => setForm({ ...form, categoria: event.target.value })}>
          {[...new Set([form.categoria ?? "", ...categories])].map(category => <option key={category}>{category}</option>)}
        </select> : <input value={form[field] ?? ""} maxLength={600} disabled={busy} onChange={event => setForm({ ...form, [field]: event.target.value })}/>}
      </label>)}
    </div>}
  </section>;
}
