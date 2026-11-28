import { useCallback, useEffect, useState, type FormEvent } from "react";
import { sophRequest } from "../api/soph-api";
import { StockOperations } from "./StockOperations";
import { Badge, Metrics, QuickActions, Records, SearchField, SelectFilter, RowActions, type Metric, type Action, type ScreenName } from "./ErpScreen";
import { Boxes, Package, PackageMinus, Plus, ShoppingCart, SlidersHorizontal, Tag, TriangleAlert, UsersRound, Wallet } from "lucide-react";

type Contact = {
  id: string; empresa_id: string; nome: string; tipo: string; telefone: string | null;
  email: string | null; documento: string | null; status: string | null;
};
type Product = {
  id: string; empresa_id: string; nome: string; categoria: string | null;
  custo: string | null; preco: string | null; quantidade: number | null;
  sku: string | null; estoque_minimo: number | null;
};
type CatalogRow = Contact | Product;
type ListResponse<T> = { status: number; records: T[]; next: string | null };
type RecordResponse<T> = { status: number; record: T };
type Field = { key: string; label: string; required?: boolean; type?: string };
const commonFields: Field[] = [
  { key: "nome", label: "Nome", required: true },
];
const contactFields: Field[] = [
  ...commonFields,
  { key: "telefone", label: "Telefone", type: "tel" },
  { key: "email", label: "E-mail", type: "email" },
  { key: "documento", label: "CPF/CNPJ" },
];
const productFields: Field[] = [
  ...commonFields,
  { key: "sku", label: "SKU" },
  { key: "categoria", label: "Categoria", required: true },
  { key: "custo", label: "Custo (ex.: 10.50)", required: true },
  { key: "preco", label: "Preço (ex.: 25.90)", required: true },
  { key: "estoque_minimo", label: "Estoque mínimo", type: "number" },
];
const catalogRequest = sophRequest;
function fieldValue(row: CatalogRow | null, key: string): string {
  if (!row) return "";
  const value = (row as unknown as Record<string, string | number | null>)[key];
  return value == null ? "" : String(value);
}
function mapContact(form: FormData): object {
  return {
    nome: String(form.get("nome") ?? "").trim(),
    tipo: String(form.get("tipo") ?? "cliente"),
    telefone: String(form.get("telefone") ?? "").trim() || null,
    email: String(form.get("email") ?? "").trim() || null,
    documento: String(form.get("documento") ?? "").trim() || null,
    status: String(form.get("status") ?? "ativo"),
  };
}
function mapProduct(form: FormData): object {
  const minimum = String(form.get("estoque_minimo") ?? "").trim();
  return {
    nome: String(form.get("nome") ?? "").trim(),
    categoria: String(form.get("categoria") ?? "").trim(),
    sku: String(form.get("sku") ?? "").trim() || null,
    custo: String(form.get("custo") ?? "").trim().replace(",", "."),
    preco: String(form.get("preco") ?? "").trim().replace(",", "."),
    estoque_minimo: minimum ? Number(minimum) : null,
  };
}

export function RealCatalog({ area }: { area: Extract<ScreenName, "contatos" | "produtos-estoque"> }) {
  const isContacts = area === "contatos";
  const resource = isContacts ? "contacts" : "products";
  const fields = isContacts ? contactFields : productFields;
  const [company, setCompany] = useState("");
  const [rows, setRows] = useState<CatalogRow[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [editing, setEditing] = useState<CatalogRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas as categorias");
  const [statusFilter, setStatusFilter] = useState("Todos os status");
  const [kindFilter, setKindFilter] = useState("Cliente");
  const [sort, setSort] = useState("Mais recentes");
  const [stockMode, setStockMode] = useState<"purchase" | "adjust" | null>(null);

  const load = useCallback(async (after?: string) => {
    setLoading(true); setError("");
    try {
      const scope = await catalogRequest<{ company: { id: string; name: string } }>("scope");
      setCompany(scope.company.name);
      const results = await catalogRequest<ListResponse<CatalogRow>>(resource, "GET", undefined, after ? { after } : undefined);
      setRows((prev) => after ? [...prev, ...results.records] : results.records);
      setNext(results.next);
    } catch (e) { setError(e instanceof Error ? e.message : "Erro de conexão."); }
    finally { setLoading(false); }
  }, [resource]);

  useEffect(() => { setCompany(""); setRows([]); setNext(null); setEditing(null); setCreating(false); setStockMode(null); void load(); }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const input = isContacts ? mapContact(new FormData(event.currentTarget)) : mapProduct(new FormData(event.currentTarget));
      const id = editing?.id;
      await catalogRequest<RecordResponse<CatalogRow>>(resource, id ? "PATCH" : "POST", input, id ? { id } : undefined);
      setCreating(false); setEditing(null);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Erro ao salvar."); }
    finally { setBusy(false); }
  }
  const allProducts = isContacts ? [] : rows as Product[];
  const allContacts = isContacts ? rows as Contact[] : [];
  const stockStatus = (p: Product) => (p.quantidade ?? 0) <= 0 ? "Sem estoque"
    : (p.quantidade ?? 0) <= (p.estoque_minimo ?? 0) ? "Estoque baixo" : "Em estoque";
  const inventoryMetrics: Metric[] = [
    ["Total de Produtos", String(allProducts.length), Package, "cyan"],
    ["Em Estoque", String(allProducts.filter(p => stockStatus(p) === "Em estoque").length), Boxes, "green"],
    ["Estoque Baixo", String(allProducts.filter(p => stockStatus(p) === "Estoque baixo").length), TriangleAlert, "gold"],
    ["Sem Estoque", String(allProducts.filter(p => stockStatus(p) === "Sem estoque").length), PackageMinus, "coral"],
  ];
  const contactsMetrics: Metric[] = [
    ["Clientes", String(allContacts.filter(c => c.tipo === "cliente").length), UsersRound, "cyan"],
    ["Fornecedores", String(allContacts.filter(c => c.tipo === "fornecedor").length), Wallet, "purple"],
  ];
  const createNew = () => { setStockMode(null); setEditing(null); setCreating(true); };
  const categories = Array.from(new Set(allProducts.map(p => p.categoria || "Sem categoria")));
  const visible = rows.filter(row => {
    const content = [row.nome, isContacts ? (row as Contact).email : (row as Product).sku,
      isContacts ? (row as Contact).telefone : (row as Product).categoria].join(" ").toLocaleLowerCase("pt-BR");
    if (!content.includes(search.toLocaleLowerCase("pt-BR"))) return false;
    if (isContacts) {
      const c = row as Contact;
      return c.tipo === (kindFilter === "Cliente" ? "cliente" : "fornecedor")
        && (statusFilter === "Todos os status" || (statusFilter === "Ativo" ? c.status === "ativo" : c.status === "em_negociacao"));
    }
    const p = row as Product;
    return (categoryFilter === "Todas as categorias" || (p.categoria || "Sem categoria") === categoryFilter)
      && (statusFilter === "Todos os status" || stockStatus(p) === statusFilter);
  }).sort((a,b) => sort === "Nome A–Z"
    ? a.nome.localeCompare(b.nome,"pt-BR")
    : (sort === "Nome Z–A" ? b.nome.localeCompare(a.nome,"pt-BR") : 0));
  const actions: Action[] = [
      ["Novo produto", Plus, "cyan sg-bright", createNew],
      ["Registrar compra", ShoppingCart, "blue", () => { setCreating(false); setEditing(null); setStockMode("purchase"); }],
      ["Ajustar estoque", SlidersHorizontal, "purple", () => { setCreating(false); setEditing(null); setStockMode("adjust"); }],
      ["Categorias", Tag, "outline", () => setCategoryFilter("Todas as categorias")],
    ];
  const openEdit = (item: CatalogRow) => { setEditing(item); setCreating(true); };
  const rowsUI = visible.map(item => {
    if(isContacts) {
      const c=item as Contact;
      return { id:c.id,
        cells:[<b className="sg-person">{c.nome}</b>, <span>{c.telefone || c.email || "—"}</span>,
          <Badge label={c.tipo === "cliente" ? "Cliente" : "Fornecedor"} color="cyan"/>,
          <Badge label={c.status === "ativo" ? "Ativo" : "Em negociação"}/>,
          <RowActions name={c.nome} view={()=>openEdit(c)} edit={()=>openEdit(c)}/>],
        mobile:<div className="sg-mobile-contact"><b>{c.nome}</b><span>{c.email || c.telefone || "—"}</span>
          <Badge label={c.tipo}/><button type="button" onClick={()=>openEdit(c)}>Editar</button></div> };
    }
    const p=item as Product;
    return {id:p.id, cells:[
      <b className="sg-person">{p.nome}</b>,p.sku||"—",
      <Badge label={p.categoria||"Sem categoria"} color="cyan"/>,
      <Badge label={String(p.quantidade ?? 0)+" un."} color="cyan"/>,
      <Badge label={stockStatus(p)}/>,
      <b>{new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Number(p.preco||0))}</b>,
      <RowActions name={p.nome} view={()=>openEdit(p)} edit={()=>openEdit(p)}/>
    ],mobile:<div className="sg-mobile-record"><Package/><span><b>{p.nome}</b><small>{p.sku||"Sem SKU"} · {p.quantidade??0} un.</small></span>
      <Badge label={stockStatus(p)}/><button type="button" onClick={()=>openEdit(p)}>Editar</button></div>};
  });
  return <section className="space-y-5" aria-label={isContacts ? "Contatos reais" : "Produtos reais"}>
    <p className="text-sm text-cyan-100">Empresa: <strong>{company || "Aguardando autorização"}</strong> · Dados reais do ERP.</p>
    {error && <p role="alert" className="sg-panel rounded-xl border border-amber-400/50 p-4 text-amber-100">{error}</p>}
    {loading && <p role="status" className="sg-panel p-4 text-cyan-100">Consultando dados reais…</p>}
    {company && !loading && <>
      <Metrics items={isContacts?contactsMetrics:inventoryMetrics}/>
      {isContacts && <div className="sg-contact-tabrow">
        <div className="sg-panel sg-contact-tabs" aria-label="Tipo de contato">
          <button aria-pressed={kindFilter==="Cliente"} onClick={()=>setKindFilter("Cliente")}><UsersRound/>Clientes ({allContacts.filter(c=>c.tipo==="cliente").length})</button>
          <button aria-pressed={kindFilter==="Fornecedor"} onClick={()=>setKindFilter("Fornecedor")}><Wallet/>Fornecedores ({allContacts.filter(c=>c.tipo==="fornecedor").length})</button>
        </div>
        <button type="button" className="sg-action sg-cyan sg-bright" onClick={createNew}><Plus/>Novo contato</button>
      </div>}
      {!isContacts && <QuickActions items={actions}/>}
      {!isContacts && stockMode && <StockOperations mode={stockMode} products={allProducts} onClose={()=>setStockMode(null)} onSaved={()=>load()}/>}
      <div className="sg-filters">
        <SearchField value={search} onChange={setSearch} placeholder={isContacts ? "Buscar por nome, telefone, e-mail ou CPF/CNPJ..." : "Buscar por nome, SKU ou categoria..."}/>
        {!isContacts && <SelectFilter label="Categoria" icon={Tag} value={categoryFilter} onChange={setCategoryFilter} options={["Todas as categorias",...categories]}/>}
        <SelectFilter label="Status" value={statusFilter} onChange={setStatusFilter}
          options={isContacts?["Todos os status","Ativo","Em negociação"]:["Todos os status","Em estoque","Estoque baixo","Sem estoque"]}/>
      </div>
      <div className="sg-sortline"><SelectFilter label="Ordenar" icon={SlidersHorizontal} value={sort} onChange={setSort} options={["Mais recentes","Nome A–Z","Nome Z–A"]}/></div>
      <Records key={search+categoryFilter+statusFilter+kindFilter+sort} name={isContacts?"Contatos":"Produtos"}
        headers={isContacts?["Nome","Contato","Tipo","Status","Ações"]:["Produto","SKU","Categoria","Estoque","Situação","Valor de venda","Ações"]} rows={rowsUI}/>
    </>}
    {next && company && <button type="button" disabled={loading} onClick={() => void load(next)}
      className="sg-action sg-outline">Carregar mais</button>}
    {creating && <div className="rounded-2xl border border-cyan-400/30 bg-slate-900/70 p-5">
      <h3 className="mb-4 font-semibold text-white">{editing ? "Editar registro" : "Novo cadastro"}</h3>
      <form onSubmit={(e) => void submit(e)} className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => <label key={field.key} className="grid gap-1 text-sm text-white">
          {field.label}
          <input name={field.key} type={field.type ?? "text"} step={field.type === "number" ? "1" : undefined}
            min={field.type === "number" ? 0 : undefined} defaultValue={fieldValue(editing, field.key)}
            required={field.required} maxLength={255}
            className="rounded-lg border border-white/20 bg-slate-950 p-3 text-white" />
        </label>)}
        {isContacts && <>
          <label className="grid gap-1 text-sm text-white">Tipo
            <select name="tipo" defaultValue={(editing as Contact | null)?.tipo ?? "cliente"} className="rounded-lg bg-slate-950 p-3">
              <option value="cliente">Cliente</option><option value="fornecedor">Fornecedor</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm text-white">Status
            <select name="status" defaultValue={(editing as Contact | null)?.status ?? "ativo"} className="rounded-lg bg-slate-950 p-3">
              <option value="ativo">Ativo</option><option value="em_negociacao">Em negociação</option>
            </select>
          </label>
        </>}
        <div className="flex gap-3 md:col-span-2">
          <button type="submit" disabled={busy} className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 disabled:opacity-50">
            {busy ? "Salvando…" : "Salvar no ERP"}
          </button>
          <button type="button" className="rounded-xl border border-white/30 px-5 py-3 text-white" onClick={() => { setCreating(false); setEditing(null); }}>Cancelar</button>
        </div>
      </form>
    </div>}
  </section>;
}
