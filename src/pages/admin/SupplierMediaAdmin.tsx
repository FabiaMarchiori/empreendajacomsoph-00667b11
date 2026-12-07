import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { SupplierImageEditor, exportImage, newDraft } from "@/components/admin/SupplierImageEditor";
import type { ImageDraft, ImageKind } from "@/components/admin/SupplierImageEditor";
import type { Database } from "@/integrations/supabase/types";

type Supplier = Database["public"]["Tables"]["fornecedores"]["Row"];
type ImagePatch = { logo_url?: string; mockup_url?: string };
const WRITE_ENABLED = import.meta.env.VITE_SUPPLIER_MEDIA_WRITES === "true";
const normalize = (value: string | null) => (value ?? "").trim().toLowerCase();
const searchText = (value: string | null) => normalize(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function profile(value: string | null) {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "https:" && ["instagram.com", "www.instagram.com"].includes(url.hostname)) return url;
  } catch { /* Invalid links are not rendered. */ }
  return null;
}
export function linkedSuppliers(rows: Supplier[], selected: Supplier): Supplier[] {
  const code = normalize(selected.codigo_fornecedor);
  const name = normalize(selected.nome_loja);
  if (!code || !name) return [selected];
  const matches = rows.filter(row => normalize(row.codigo_fornecedor) === code);
  const names = new Set(matches.map(row => normalize(row.nome_loja)));
  const profiles = new Set(matches.map(row => normalize(row.Instagram_url).replace(/\/$/, "")).filter(Boolean));
  return names.size === 1 && names.has(name) && profiles.size <= 1 ? matches : [selected];
}
const missing = (url: string | null) => !url?.trim();
const fields = "id,nome_loja,codigo_fornecedor,categoria,Instagram_url,logo_url,mockup_url,created_at,Endereco,Whatsapp";
async function getSuppliers(): Promise<Supplier[]> {
  const rows: Supplier[] = [];
  for (let start = 0; ; start += 500) {
    const { data, error } = await supabase.from("fornecedores").select(fields).order("id").range(start, start + 499);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}
function exportBackup(rows: Supplier[]) {
  const blob = new Blob([JSON.stringify({ date: new Date().toISOString(), rows: rows.map(({ id, codigo_fornecedor, nome_loja, logo_url, mockup_url }) => ({ id, codigo_fornecedor, nome_loja, logo_url, mockup_url })) }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = "backup-imagens-fornecedores.json"; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function SupplierMediaAdmin() {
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
  const [saving, setSaving] = useState(false);
  const [backup, setBackup] = useState<Supplier[]>([]);
  const selected = rows.find(row => row.id === selectedId);
  const linked = selected ? linkedSuppliers(rows, selected) : [];
  const targets = selected ? (allLinked ? linked : [selected]) : [];
  const categories = [...new Set(rows.map(row => row.categoria).filter((value): value is string => !!value))].sort();
  const needle = searchText(search);
  const visible = rows.filter(row => (!category || row.categoria === category) && (!needle || [row.nome_loja, row.codigo_fornecedor].some(value => searchText(value).includes(needle))) && (filter === "all" || (filter === "logo" && missing(row.logo_url)) || (filter === "mockup" && missing(row.mockup_url)) || (filter === "complete" && !missing(row.logo_url) && !missing(row.mockup_url)))).sort((a,b) => (a.nome_loja ?? "").localeCompare(b.nome_loja ?? "", "pt-BR") || a.id-b.id);
  function choose(id: number | null) {
    if (saving || (logo || mockup) && !window.confirm("Descartar os recortes ainda não salvos?")) return;
    setSelectedId(id); setLogo(null); setMockup(null); setAllLinked(true);
  }
  async function save(kind: ImageKind | "both", next = false) {
    if (saving || !WRITE_ENABLED || !selected || !targets.length) return;
    const requested: { kind: ImageKind; draft: ImageDraft }[] = [];
    if ((kind === "logo" || kind === "both") && logo) requested.push({ kind: "logo", draft: logo });
    if ((kind === "mockup" || kind === "both") && mockup) requested.push({ kind: "mockup", draft: mockup });
    if (!requested.length) return;
    if (next && ((logo && !requested.some(x => x.kind === "logo")) || (mockup && !requested.some(x => x.kind === "mockup")))) return;
    if (!window.confirm("Salvar " + requested.map(x => x.kind === "logo" ? "logotipo" : "mockup").join(" e ") + " de " + (selected.nome_loja ?? "fornecedor") + " em " + targets.length + " registro(s) reais?")) return;
    setSaving(true);
    const ids = targets.map(row => row.id);
    try {
      const permission = await supabase.rpc("is_admin");
      if (permission.error || permission.data !== true) throw new Error("Operação não autorizada.");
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
      if (next) {
        const position = visible.findIndex(row => row.id === selected.id);
        const candidates = [...visible.slice(position + 1), ...visible.slice(0, Math.max(0, position))];
        setSelectedId(candidates.find(row => !ids.includes(row.id))?.id ?? null);
        setAllLinked(true);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível confirmar o salvamento. Atualize a lista antes de tentar novamente.");
      await client.invalidateQueries({ queryKey: ["admin-supplier-media"] });
    } finally { setSaving(false); }
  }
  const instagram = selected && profile(selected.Instagram_url);
  return <main className="min-h-screen bg-[#07172b] text-white p-4 md:p-8">
    <div className="max-w-7xl mx-auto space-y-5">
      <Link to="/" className="text-sm text-cyan-200 underline">← Voltar ao aplicativo</Link>
      <header><p className="text-cyan-300 font-semibold text-sm">ADMINISTRAÇÃO</p><h1 className="text-2xl md:text-3xl font-bold mt-1">Gerenciador de Imagens dos Fornecedores</h1><p className="text-slate-300 mt-2">Localize, recorte e substitua logos e mockups. Nenhuma imagem é alterada até salvar.</p></header>
      {!WRITE_ENABLED && <p role="status" className="rounded-xl border border-amber-400/40 bg-amber-950/30 p-3 text-sm text-amber-200">Modo de validação: recortes e prévias disponíveis. O salvamento real está desativado nesta versão.</p>}
      {WRITE_ENABLED && <p className="rounded-xl border border-amber-400/40 p-3 text-sm text-amber-200">Atenção: salvar altera o catálogo real conectado a este ambiente. Confira os registros e a imagem antes de confirmar.</p>}
      <div className="grid grid-cols-3 gap-2 text-center">{[{label:"Registros",value:rows.length},{label:"Sem logo",value:rows.filter(r=>missing(r.logo_url)).length},{label:"Sem mockup",value:rows.filter(r=>missing(r.mockup_url)).length}].map(s=><div key={s.label} className="rounded-xl border border-cyan-900 bg-[#0b2238] p-3"><strong className="text-2xl text-cyan-200 block">{s.value}</strong><span className="text-xs">{s.label}</span></div>)}</div>
      <div className="grid gap-3 md:grid-cols-3">
        <label className="text-sm">Buscar por nome ou código<input className="block w-full mt-1 rounded-lg bg-[#0b2238] border border-cyan-900 p-3" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Nome ou código" /></label>
        <label className="text-sm">Categoria<select className="block w-full mt-1 rounded-lg bg-[#0b2238] border border-cyan-900 p-3" value={category} onChange={event=>setCategory(event.target.value)}><option value="">Todas</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        <label className="text-sm">Situação<select className="block w-full mt-1 rounded-lg bg-[#0b2238] border border-cyan-900 p-3" value={filter} onChange={event=>setFilter(event.target.value)}><option value="all">Todos</option><option value="logo">Sem logotipo</option><option value="mockup">Sem mockup</option><option value="complete">Cadastro completo</option></select></label>
      </div>
      {query.isPending && <p role="status">Carregando fornecedores…</p>}
      {query.isError && <p role="alert">Não foi possível carregar o catálogo. <button className="underline" onClick={()=>void query.refetch()}>Tentar novamente</button></p>}
      <div className="grid lg:grid-cols-[300px_minmax(0,1fr)] gap-4">
        <aside className="rounded-xl border border-cyan-900 bg-[#0b2238] p-3"><p className="text-sm mb-3">{visible.length} registro(s) encontrado(s)</p><div className="max-h-[55vh] overflow-y-auto space-y-1">{visible.map(row=><button type="button" disabled={saving} aria-pressed={row.id===selectedId} key={row.id} onClick={()=>choose(row.id)} className={"block text-left w-full rounded-lg p-2 text-sm border "+(row.id===selectedId?"border-cyan-400 bg-cyan-950":"border-transparent hover:bg-white/5")}><strong className="block">{row.nome_loja}</strong><span className="text-xs text-slate-300">{row.codigo_fornecedor ?? "Sem código"} · {row.categoria}</span><span className="block text-xs text-cyan-200">Logo: {missing(row.logo_url)?"pendente":"OK"} · Mockup: {missing(row.mockup_url)?"pendente":"OK"}</span></button>)}</div></aside>
        {selected ? <section className="min-w-0 space-y-4">
          <div className="rounded-xl border border-cyan-900 bg-[#0b2238] p-4"><h2 className="text-xl font-bold">{selected.nome_loja}</h2><p className="text-sm text-slate-300">{selected.codigo_fornecedor ?? "Sem código"}</p>{instagram && <a className="text-cyan-200 underline text-sm" href={instagram.href} target="_blank" rel="noopener noreferrer">Abrir Instagram ↗</a>}<label className="flex items-start gap-2 mt-3 text-sm"><input type="checkbox" className="mt-1 accent-cyan-400" checked={allLinked && linked.length>1} disabled={saving || linked.length<2} onChange={event=>setAllLinked(event.target.checked)} /> Atualizar todos os registros vinculados com identidade conferida ({linked.length})</label><p className="text-xs text-slate-300 mt-2">Registros que serão atualizados: {targets.map(t=>t.categoria+" (#"+t.id+")").join(", ")}.</p>{linked.length===1 && <p className="text-xs text-slate-300 mt-1">Sem vínculo múltiplo confirmado. Apenas o registro selecionado será atualizado.</p>}</div>
          <div className="grid md:grid-cols-2 gap-3">
            <SupplierImageEditor key={selected.id+"logo"} kind="logo" current={selected.logo_url} draft={logo} onChange={setLogo} disabled={saving}/>
            <SupplierImageEditor key={selected.id+"mockup"} kind="mockup" current={selected.mockup_url} draft={mockup} onChange={setMockup} disabled={saving}/>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {mockup && <button className="underline text-cyan-200" disabled={saving} onClick={()=>setLogo(newDraft(mockup.image))}>Usar print do mockup para a logo</button>}
            {logo && <button className="underline text-cyan-200" disabled={saving} onClick={()=>setMockup(newDraft(logo.image))}>Usar print da logo para o mockup</button>}
          </div>
          <div className="flex flex-wrap gap-2">{([{kind:"logo",label:"Salvar logo",disabled:!logo},{kind:"mockup",label:"Salvar mockup",disabled:!mockup},{kind:"both",label:"Salvar imagens",disabled:!logo&&!mockup}] as const).map(b=><button key={b.kind} disabled={!WRITE_ENABLED||saving||b.disabled} onClick={()=>void save(b.kind)} className="rounded-xl bg-[#e0f2f9] text-[#0b3045] font-bold px-4 py-3 disabled:opacity-40">{b.label}</button>)}<button disabled={!WRITE_ENABLED||saving||(!logo&&!mockup)} onClick={()=>void save("both",true)} className="rounded-xl bg-cyan-700 px-4 py-3 font-semibold disabled:opacity-40">Salvar e ir para o próximo →</button></div>
          {saving && <p role="status">Salvando…</p>}
        </section> : <p className="text-slate-300 p-6">Selecione um fornecedor para visualizar ou substituir suas imagens.</p>}
      </div>
      {backup.length>0 && <button className="text-cyan-200 underline text-sm" onClick={()=>exportBackup(backup)}>Baixar backup dos endereços anteriores desta sessão</button>}
      <p className="text-xs text-slate-400">O editor gera somente a área selecionada em WebP. As imagens antigas não são excluídas automaticamente. As imagens do catálogo são públicas por endereço; não inclua conteúdo privado.</p>
    </div>
  </main>;
}
