import { supplierCategories } from "@/lib/supplierCategories";
import type { ImportTotals } from "@/features/supplier-workspace/records";
import { useCallback, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Image, Images, Instagram, Search, Smartphone } from "lucide-react";
import "./supplier-media-workspace.css";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { verifySupplierMediaPermission } from "@/components/admin/supplier-image-source";
import { SupplierImageEditor, type SupplierImageEditorHandle } from "@/components/admin/SupplierImageEditor";
import { exportImage, newDraft } from "@/components/admin/supplier-image-crop";
import type { ImageDraft, ImageKind } from "@/components/admin/supplier-image-crop";
import { categoryKey, categoryOptions, linkedSuppliers, searchText, supplierMediaWritesEnabled } from "./supplier-media";
import type { Supplier } from "./supplier-media";
import { CatalogDetailsEditor, type CatalogDetailsHandle } from "@/features/supplier-workspace/CatalogDetailsEditor";
import { SupplierWorkspace } from "@/features/supplier-workspace/SupplierWorkspace";

type ImagePatch = { logo_url?: string; mockup_url?: string };
const DEMO_WRITES = import.meta.env.VITE_SUPPLIER_LOCAL_DEMO === "true" &&
  typeof window !== "undefined" && window.location.hostname === import.meta.env.VITE_SUPPLIER_DEMO_HOST;
const WRITE_ENABLED = DEMO_WRITES || (typeof window !== "undefined" && import.meta.env.PROD &&
  supplierMediaWritesEnabled(import.meta.env.VITE_SUPPLIER_MEDIA_WRITES, window.location.origin));

function profile(value: string | null) {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "https:" && ["instagram.com", "www.instagram.com"].includes(url.hostname)) return url;
  } catch { /* Invalid links are not rendered. */ }
  return null;
}
const missing = (url: string | null) => !url?.trim();
const fields = "id,nome_loja,codigo_fornecedor,categoria,categorias_adicionais,Instagram_url,logo_url,mockup_url,Whatsapp,Endereco";
type ManagedSupplier = Supplier & { Whatsapp: string | null; Endereco: string | null };
async function getSuppliers(): Promise<ManagedSupplier[]> {
  const rows: ManagedSupplier[] = [];
  for (let start = 0; ; start += 500) {
    const { data, error } = await supabase.from("fornecedores").select(fields).order("id").range(start, start + 499);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}
function exportRow(row: ManagedSupplier) {
  return {
    ...row, nome_loja: row.nome_loja ?? "", Whatsapp: row.Whatsapp ?? "", Endereco: row.Endereco ?? "",
    Instagram_url: row.Instagram_url ?? "", categoria: row.categoria ?? "", categorias_adicionais: row.categorias_adicionais, logo_url: row.logo_url ?? "",
    mockup_url: row.mockup_url ?? "", codigo_fornecedor: row.codigo_fornecedor ?? "",
  };
}
function exportBackup(rows: Supplier[]) {
  const blob = new Blob([JSON.stringify({ date: new Date().toISOString(), rows: rows.map(({ id, codigo_fornecedor, nome_loja, logo_url, mockup_url }) => ({ id, codigo_fornecedor, nome_loja, logo_url, mockup_url })) }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = "backup-imagens-fornecedores.json"; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function SupplierMediaAdmin({ importSamples, transfer, privateReview = false, demoImportTotals }: { importSamples?: ReactNode; transfer?: ReactNode; privateReview?: boolean; demoImportTotals?: ImportTotals }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["admin-supplier-media", user?.id], queryFn: getSuppliers, gcTime: 0, staleTime: 0 });
  const rows = query.data ?? [];
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [allLinked, setAllLinked] = useState(true);
  const [logo, setLogo] = useState<ImageDraft | null>(null);
  const [mockup, setMockup] = useState<ImageDraft | null>(null);
  const [cropActivity, setCropActivity] = useState({ logo: false, mockup: false });
  const onCropActivity = useCallback((kind: ImageKind, active: boolean) => {
    setCropActivity(previous => previous[kind] === active ? previous : { ...previous, [kind]: active });
  }, []);
  const cropActive = cropActivity.logo || cropActivity.mockup;
  const [saving, setSaving] = useState(false);
  const [commercialPending, setCommercialPending] = useState(false);
  const [commercialBusy, setCommercialBusy] = useState(false);
  const commercialEditor = useRef<CatalogDetailsHandle>(null);
  const logoEditor = useRef<SupplierImageEditorHandle>(null);
  const mockupEditor = useRef<SupplierImageEditorHandle>(null);
  const [backup, setBackup] = useState<Supplier[]>([]);
  const selected = rows.find(row => row.id === selectedId);
  const linked = selected ? linkedSuppliers(rows, selected) : [];
  const targets = selected ? (allLinked ? linked : [selected]) : [];
  const categories = categoryOptions(rows);
  const needle = searchText(search);
  const visible = rows.filter(row => (!category || supplierCategories(row).some(name => categoryKey(name) === category)) && (!needle || [row.nome_loja, row.codigo_fornecedor, row.Instagram_url].some(value => searchText(value).includes(needle))) && (filter === "all" || (filter === "logo" && missing(row.logo_url)) || (filter === "mockup" && missing(row.mockup_url)) || (filter === "complete" && !missing(row.logo_url) && !missing(row.mockup_url)))).sort((a,b) => (a.nome_loja ?? "").localeCompare(b.nome_loja ?? "", "pt-BR") || a.id-b.id);
  const position = visible.findIndex(row => row.id === selectedId);
  const previous = position > 0 ? visible[position - 1] : undefined;
  const following = visible[position + 1];
  const saveTargets = new Set(targets.map(row => row.id));
  const nextAfterSave = [...visible.slice(position + 1), ...visible.slice(0, Math.max(0, position))]
    .find(row => !saveTargets.has(row.id));
  const pendingImages = Boolean(logo || mockup);

  function choose(id: number | null) {
    if (saving || commercialBusy || cropActive || ((pendingImages || commercialPending)
      && !window.confirm("Descartar as alterações ainda não salvas?"))) return;
    setSelectedId(id); setLogo(null); setMockup(null); setAllLinked(true);
  }
  async function save(kind: ImageKind | "both", next = false) {
    if (saving || commercialBusy || !selected || !targets.length || (next && !nextAfterSave)) return;
    if (kind === "both" ? cropActive : cropActivity[kind]) return;
    const includeCommercial = kind === "both" && commercialPending;
    const requested: { kind: ImageKind; draft: ImageDraft }[] = [];
    if ((kind === "logo" || kind === "both") && logo) requested.push({ kind: "logo", draft: logo });
    if ((kind === "mockup" || kind === "both") && mockup) requested.push({ kind: "mockup", draft: mockup });
    if ((!includeCommercial && !requested.length) || (requested.length && !WRITE_ENABLED)) return;
    const edits = requested.map(item => item.kind === "logo" ? "logotipo" : "mockup").join(" e ");
    const images = edits && `${edits} em ${targets.length} registro(s)`;
    const details = includeCommercial ? "dados comerciais apenas neste cadastro" : "";
    if (!DEMO_WRITES && !window.confirm(`Salvar ${[images, details].filter(Boolean).join(" e ")} de ${selected.nome_loja ?? "fornecedor"} no catálogo oficial?`)) return;
    setSaving(true);
    const ids = targets.map(row => row.id);
    try {
      if (requested.length) {
        if (!await verifySupplierMediaPermission()) throw new Error("Operação não autorizada.");
        const current = await supabase.from("fornecedores").select(fields).in("id", ids);
        if (current.error) throw current.error;
        if (current.data.length !== ids.length || current.data.some(row => {
          const previous = targets.find(t => t.id === row.id);
          return !previous || row.codigo_fornecedor !== previous.codigo_fornecedor || row.nome_loja !== previous.nome_loja || row.Instagram_url !== previous.Instagram_url || row.logo_url !== previous.logo_url || row.mockup_url !== previous.mockup_url;
        })) throw new Error("O cadastro mudou. Atualize a lista antes de salvar.");
        setBackup(previous => [...previous, ...current.data]);
        const encoded = await Promise.all(requested.map(async item => ({ kind: item.kind, blob: await exportImage(item.draft, item.kind) })));
        const patch: ImagePatch = {};
        for (const item of encoded) {
          const path = "managed/" + selected.id + "/" + item.kind + "-" + crypto.randomUUID() + ".webp";
          const uploaded = await supabase.storage.from("supplier-images").upload(path, item.blob, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
          if (uploaded.error) throw uploaded.error;
          const url = supabase.storage.from("supplier-images").getPublicUrl(path).data.publicUrl;
          if (item.kind === "logo") patch.logo_url = url; else patch.mockup_url = url;
        }
        const updated = await supabase.from("fornecedores").update(patch).in("id", ids).select("id,logo_url,mockup_url");
        if (updated.error) throw updated.error;
        if (updated.data.length !== ids.length || updated.data.some(row => Object.entries(patch).some(([field, value]) => row[field as keyof ImagePatch] !== value))) throw new Error("Não foi possível confirmar todos os registros. Confira a lista; os arquivos anteriores foram preservados.");
        await Promise.all([client.invalidateQueries({ queryKey: ["admin-supplier-media"] }), client.invalidateQueries({ queryKey: ["supabase-suppliers"] }), client.invalidateQueries({ queryKey: ["supabase-supplier"] })]);
        if (patch.logo_url) setLogo(null);
        if (patch.mockup_url) setMockup(null);
        toast.success("Imagens atualizadas em " + ids.length + " registro(s).");
      }
      if (includeCommercial && !await commercialEditor.current?.save()) return;
      if (next) {
        setSelectedId(nextAfterSave?.id ?? null);
        setAllLinked(true);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível confirmar o salvamento. Atualize a lista antes de tentar novamente.");
      await client.invalidateQueries({ queryKey: ["admin-supplier-media"] });
    } finally { setSaving(false); }
  }
  async function removeImage(kind: ImageKind) {
    if (!WRITE_ENABLED || saving || !selected) return;
    const field = kind === "logo" ? "logo_url" : "mockup_url";
    const original = selected[field];
    if (!original) return;
    const label = kind === "logo" ? "logo" : "mockup";
    if (!window.confirm("Remover o " + label + " cadastrado de " + selected.nome_loja + " (registro #" + selected.id + (DEMO_WRITES ? ")? A alteração é local à demonstração." : ")? Apenas este registro será alterado no catálogo real. O arquivo anterior será preservado."))) return;
    setSaving(true);
    try {
      if (!await verifySupplierMediaPermission()) throw new Error("Operação não autorizada.");
      const fresh = await supabase.from("fornecedores").select(fields).eq("id", selected.id).single();
      if (fresh.error) throw fresh.error;
      if (fresh.data[field] !== original || fresh.data.nome_loja !== selected.nome_loja || fresh.data.codigo_fornecedor !== selected.codigo_fornecedor) throw new Error("O cadastro mudou. Atualize a lista antes de remover.");
      setBackup(previous => [...previous, fresh.data]);
      const patch = kind === "logo" ? { logo_url: null } : { mockup_url: null };
      const result = await supabase.from("fornecedores").update(patch).eq("id", selected.id).eq(field, original).select("id,logo_url,mockup_url");
      if (result.error) throw result.error;
      if (result.data.length !== 1 || result.data[0][field] !== null) throw new Error("Não foi possível confirmar a remoção. Atualize a lista.");
      if (kind === "logo") setLogo(null); else setMockup(null);
      toast.success("Imagem removida do cadastro. O arquivo anterior foi preservado.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível confirmar a remoção.");
    } finally {
      await Promise.all([client.invalidateQueries({queryKey:["admin-supplier-media"]}),client.invalidateQueries({queryKey:["supabase-suppliers"]}),client.invalidateQueries({queryKey:["supabase-supplier"]})]);
      setSaving(false);
    }
  }
  const instagram = selected && profile(selected.Instagram_url);
  const canSave = (!pendingImages || WRITE_ENABLED) && (pendingImages || commercialPending);
  const complete = rows.filter(row => !missing(row.logo_url) && !missing(row.mockup_url)).length;
  return <main className="supplier-media-workspace min-h-screen text-white">
    <div className="smw-shell">
      <header className="smw-header">
        <div>
          <Link to="/conta" className="smw-back sw-satin"><ArrowLeft size={15}/> Conta / Plano</Link>
          <h1>Gerenciador de Fornecedores</h1>
          <p className="smw-subtitle">Acompanhe o catálogo, as imagens e a preparação de fornecedores.</p>
          {(DEMO_WRITES || privateReview) && <p className="smw-demo-label">{privateReview ? "Conferência privada · lote de Bolsas · catálogo em cópia de leitura" : "Ambiente demonstrativo"}</p>}
        </div>
      </header>
      {transfer}
      <SupplierWorkspace reviewOnly={privateReview} catalogCropActive={cropActive} catalog={rows.map(exportRow)} catalogSelection={visible.map(exportRow)} importSamples={importSamples} demoImportTotals={demoImportTotals}>
      {!DEMO_WRITES && !privateReview && <p role="status" className="smw-notice">{WRITE_ENABLED ? "Catálogo oficial · Confira os registros antes de salvar." : "Modo de validação · Recortes e prévias disponíveis."}</p>}
      <div className="smw-stats">
        {([{label:"Sem logo",value:rows.filter(r=>missing(r.logo_url)).length,icon:Image,tone:"pink"},{label:"Sem mockup",value:rows.filter(r=>missing(r.mockup_url)).length,icon:Smartphone,tone:"violet"},{label:"Completos",value:complete,icon:CheckCircle2,tone:"green"}] as const).map(s=><div key={s.label} className="smw-stat" data-tone={s.tone}><span className="smw-stat-icon"><s.icon size={22}/></span><div><strong>{s.value}</strong><span>{s.label}</span></div></div>)}
      </div>
      <div className="smw-filters">
        <label>Buscar fornecedor<span className="smw-search"><Search size={17}/><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Nome ou código" /></span></label>
        <label>Categoria<select value={category} onChange={event=>setCategory(event.target.value)}><option value="">Todas</option>{categories.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select></label>
        <label>Situação<select value={filter} onChange={event=>setFilter(event.target.value)}><option value="all">Todos</option><option value="logo">Sem logotipo</option><option value="mockup">Sem mockup</option><option value="complete">Cadastro completo</option></select></label>
      </div>
      {query.isPending && <p role="status">Carregando fornecedores…</p>}
      {query.isError && <p role="alert">Não foi possível carregar o catálogo. <button className="sw-action" data-tone="blue" onClick={()=>void query.refetch()}>Tentar novamente</button></p>}
      <div className="smw-workbench">
        <aside className="smw-list">
          <div className="smw-list-heading"><h2>Fornecedores</h2><span>{visible.length}</span></div>
          <div className="smw-list-scroll">
            {!visible.length && <p className="smw-muted p-3 text-sm">Nenhum registro encontrado.</p>}
            {visible.map(row=><button type="button" disabled={saving || cropActive} aria-pressed={row.id===selectedId} key={row.id} onClick={()=>choose(row.id)} className="smw-supplier">
              <strong>{row.nome_loja || "Sem nome"}</strong>
              <span className="smw-supplier-category">{row.codigo_fornecedor ?? "Sem código"} · {supplierCategories(row).join(" · ") || "Sem categoria"}</span>
              <span className="smw-statuses"><span data-ok={!missing(row.logo_url)}>Logo {missing(row.logo_url)?"pendente":"OK"}</span><span data-ok={!missing(row.mockup_url)}>Mockup {missing(row.mockup_url)?"pendente":"OK"}</span></span>
            </button>)}
          </div>
        </aside>
        {selected ? <section className="smw-detail">
          <div className="sw-sticky" role="group" aria-label="Ações do catálogo">
            <div className="sw-line">
              <button type="button" className="sw-action" data-tone="slate" disabled={saving || commercialBusy || cropActive || !previous} onClick={() => previous && choose(previous.id)}><ArrowLeft size={15}/> Anterior</button>
              <button type="button" className="sw-action" data-tone="turquoise" disabled={saving || commercialBusy || cropActive || !canSave} onClick={() => void save("both")}>Salvar</button>
              <button type="button" className="sw-primary" disabled={saving || commercialBusy || cropActive || !canSave || !nextAfterSave} onClick={() => void save("both", true)}>Salvar e próximo <ArrowRight size={15}/></button>
              <button type="button" className="sw-action" data-tone="blue" disabled={saving || commercialBusy || cropActive || !following} onClick={() => following && choose(following.id)}>{pendingImages || commercialPending ? "Pular fornecedor" : "Próximo"}</button>
            </div>
            <p role="status">{saving || commercialBusy ? "Salvando…" : cropActive ? "Recorte em edição no card" : pendingImages ? "Recortes confirmados aguardando salvamento" : commercialPending ? "Dados comerciais aguardando salvamento" : position >= 0 ? `${position + 1} de ${visible.length}` : "Fornecedor fora do filtro"}</p>
          </div>
          <div className="smw-identity">
            <div className="smw-identity-top"><div><p className="smw-eyebrow">FORNECEDOR SELECIONADO</p><h2>{selected.nome_loja}</h2><p className="smw-muted text-sm">{selected.codigo_fornecedor ?? "Sem código"} · {supplierCategories(selected).join(" · ")}</p></div>
              {instagram && <a className="smw-instagram sw-action" data-tone="magenta" href={instagram.href} target="_blank" rel="noopener noreferrer"><Instagram size={17}/> Abrir Instagram <ArrowRight size={14}/></a>}
            </div>
            {linked.length>1 ? <label className="smw-linked"><input type="checkbox" className="accent-cyan-400" checked={allLinked} disabled={saving} onChange={event=>setAllLinked(event.target.checked)} /> Atualizar todos os {linked.length} registros vinculados</label> : <p className="smw-muted text-xs mt-2">Atualização individual · registro #{selected.id}</p>}
            {linked.length>1 && <p className="smw-muted text-xs mt-2">Registros selecionados: {targets.map(t=>t.categoria+" (#"+t.id+")").join(", ")}.</p>}
          </div>
          <CatalogDetailsEditor key={selected.id} ref={commercialEditor} disabled={saving}
            onPending={setCommercialPending} onBusy={setCommercialBusy}
            supplier={{ ...selected, Whatsapp: selected.Whatsapp ?? null, Endereco: selected.Endereco ?? null }}/>
          <div className="smw-editors">
            {([{ kind: "logo", image: logo, change: setLogo }, { kind: "mockup", image: mockup, change: setMockup }] as const).map(item => <div key={selected.id + item.kind} className="smw-image-panel">
              <SupplierImageEditor ref={item.kind === "logo" ? logoEditor : mockupEditor} supplierId={selected.id} kind={item.kind} current={selected[item.kind === "logo" ? "logo_url" : "mockup_url"]}
                draft={item.image} onChange={item.change} onCropActivity={onCropActivity} disabled={saving || commercialBusy}
                onRemove={WRITE_ENABLED ? () => void removeImage(item.kind) : undefined}
                onSave={() => void save(item.kind)} saveDisabled={!WRITE_ENABLED}/>
            </div>)}
          </div>
          {(logo || mockup) && <div className="smw-reuse">
            {mockup && <button className="sw-action" data-tone="violet" disabled={saving || commercialBusy} onClick={() => logoEditor.current?.openCrop(newDraft(mockup.image))}>Usar print do mockup para a logo</button>}
            {logo && <button className="sw-action" data-tone="violet" disabled={saving || commercialBusy} onClick={() => mockupEditor.current?.openCrop(newDraft(logo.image,"mockup"))}>Usar print da logo para o mockup</button>}
          </div>}

        </section> : <section className="smw-empty"><Images size={48} strokeWidth={1.4}/><h2>Selecione um fornecedor</h2><p>Escolha um registro da lista para visualizar, cadastrar ou substituir suas imagens.</p></section>}
      </div>
      {backup.length>0 && <button className="sw-action text-sm" data-tone="blue" onClick={()=>exportBackup(backup)}>Baixar backup dos endereços anteriores desta sessão</button>}
      <p className="smw-footer">Apenas a área recortada é enviada em WebP. As imagens antigas são preservadas. Use somente conteúdo público do perfil.</p>
      </SupplierWorkspace>
    </div>
  </main>;
}
