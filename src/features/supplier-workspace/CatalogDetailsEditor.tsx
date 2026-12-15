import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { commercialFields, fieldLabels, instagramURL } from "./records";
import { categorySelection, supplierCategories } from "@/lib/supplierCategories";
import { SupplierCategoryPicker } from "./SupplierCategoryPicker";
import { readWorkspace, workspace } from "./api";

type CommercialFields = Record<typeof commercialFields[number], string | null> & { categorias_adicionais?: string[] };

export type CatalogDetailsHandle = { save: () => Promise<boolean> };

export const CatalogDetailsEditor = forwardRef<CatalogDetailsHandle, {
  supplier: CommercialFields & { id: number };
  onPending: (pending: boolean) => void;
  onBusy: (busy: boolean) => void;
  disabled: boolean;
}>(function CatalogDetailsEditor({ supplier, onPending, onBusy, disabled }, ref) {
  const client = useQueryClient();
  const [form, setForm] = useState<CommercialFields | null>(null);
  const [expected, setExpected] = useState<CommercialFields | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const dirty = Boolean(form && expected && (commercialFields.some(field => form[field] !== expected[field]) || form.categorias_adicionais !== expected.categorias_adicionais));
  useEffect(() => { onPending(dirty); return () => onPending(false); }, [dirty, onPending]);

  function working(value: boolean) {
    onBusy(value);
    setBusy(value);
  }
  useImperativeHandle(ref, () => ({ save: () => save(false) }));

  if (import.meta.env.VITE_SUPPLIER_WORKSPACE_PUBLISH !== "true") return null;

  async function start() {
    working(true);
    setMessage("");
    try {
      const data = await readWorkspace();
      const fields = { nome_loja: supplier.nome_loja, Whatsapp: supplier.Whatsapp, Endereco: supplier.Endereco,
        Instagram_url: supplier.Instagram_url, categoria: supplier.categoria, categorias_adicionais: supplier.categorias_adicionais ?? [] };
      setExpected(fields);
      setCategories(data.categories);
      setForm(fields);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível abrir a edição.");
    } finally { working(false); }
  }
  async function save(confirm = true) {
    if (!form || !expected) return true;
    if (busy) return false;
    if (!dirty) { setForm(null); return true; }
    if (confirm && !window.confirm("Salvar os dados comerciais deste registro?")) return false;
    working(true);
    setMessage("");
    try {
      if (!supplierCategories(form).length) throw new Error("Selecione pelo menos uma categoria.");
      const fields = { ...form };
      if (fields.Instagram_url && fields.Instagram_url !== expected.Instagram_url) {
        fields.Instagram_url = instagramURL(fields.Instagram_url);
        if (!fields.Instagram_url) throw new Error("Informe um perfil válido do Instagram.");
      }
      await workspace("edit_catalog", { id: supplier.id, expected, fields });
      await Promise.all(["admin-supplier-media", "supabase-suppliers", "supabase-supplier", "supabase-categories", "bolsas-suppliers"].map(key => client.invalidateQueries({ queryKey: [key] })));
      setForm(null);
      setMessage("Dados comerciais salvos.");
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível confirmar o salvamento.");
      return false;
    } finally { working(false); }
  }
  return <section className="sw-catalog-editor">
    <div className="sw-line">
      {form ? <>
        <button type="button" className="sw-primary" disabled={busy || disabled} onClick={() => void save()}>Salvar dados comerciais</button>
        <button type="button" className="sw-action" data-tone="slate" disabled={busy || disabled} onClick={() => setForm(null)}>Fechar edição comercial</button>
      </> : <button type="button" className="sw-action" data-tone="blue" disabled={busy || disabled} onClick={() => void start()}>Editar dados comerciais</button>}
    </div>
    {message && <p role="status">{message}</p>}
    {form && <div className="sw-form">
      {commercialFields.map(field => field === "categoria" ?
        <SupplierCategoryPicker key={field} options={categories} selected={supplierCategories(form)} disabled={busy || disabled}
          onChange={labels => setForm({ ...form, ...categorySelection(labels, form.categoria) })}/> :
        <label key={field}>{fieldLabels[field]}
          <input disabled={busy || disabled} value={form[field] ?? ""} maxLength={600}
            onChange={event => setForm({ ...form, [field]: event.target.value })}/>
        </label>)}
    </div>}
  </section>;
});
