import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { sophRequest } from "../api/soph-api";
import { Badge, Metrics, QuickActions, Records, RowActions, SearchField, SelectFilter, type Action, type Metric, type ScreenName } from "./ErpScreen";
import { ArrowDown, ArrowUp, CalendarDays, ChartNoAxesColumnIncreasing, CreditCard, Database, Eye, List, Plus, Search, ShoppingCart, SlidersHorizontal, Tag, UsersRound, Wallet } from "lucide-react";
import { useNavigate } from "react-router-dom";

type Scope = { company: { id: string; name: string } };
type Page<T> = { status: number; records: T[]; next: string | null };
type Contact = { id: string; nome: string; tipo: string };
type Product = { id: string; nome: string; quantidade: number; preco: string };
type Sale = { id: string; cliente_nome: string; valor_total: string; status: string; forma_pagamento: string;
  created_at: string; total_itens: number };
type Entry = { id: string; type: "receita" | "despesa"; descricao: string; value: string; date: string;
  category: string; status: "Pago" | "Pendente" | "Recebido"; venda_id: string | null };

const formatMoney = (amount: string | number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(amount));
const inputClass = "w-full min-h-11 rounded-xl border border-white/20 bg-slate-950 px-3 py-2.5 text-white";
const labelClass = "grid gap-1 text-sm text-white";
type SaleLine = { produto_id: string; quantidade: number };
const blankLine = (): SaleLine => ({ produto_id: "", quantidade: 1 });

async function loadPages<T>(resource: "contacts" | "products" | "sales" | "finance"): Promise<T[]> {
  let after: string | null = null;
  let all: T[] = [];
  for (let page = 0; page < 10; page++) {
    const data: Page<T> = await sophRequest<Page<T>>(resource, "GET", undefined, after ? { after } : undefined);
    all = [...all, ...data.records];
    if (!data.next) return all;
    after = data.next;
  }
  throw new Error("Há mais registros do que o limite da consulta. Contate o suporte.");
}
function dateNow(): string { return new Date().toISOString().slice(0, 10); }
function OperationButton({ children, onClick, disabled }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  return <button type={onClick ? "button" : "submit"} onClick={onClick} disabled={disabled}
    className="min-h-11 rounded-xl bg-cyan-400 px-5 py-2.5 font-semibold text-slate-950 disabled:opacity-50">{children}</button>;
}

export function RealOperations({ area, period = "all" }: { area: Extract<ScreenName, "vendas" | "financeiro">; period?: "all" | "current" | "previous" }) {
  const navigate = useNavigate();
  const isSales = area === "vendas";
  const [company, setCompany] = useState("");
  const [sales, setSales] = useState<Sale[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [lines, setLines] = useState<SaleLine[]>([blankLine()]);
  const [createOpen, setCreateOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos os status");
  const [sort, setSort] = useState("Mais recentes");
  const [financeKindFilter, setFinanceKindFilter] = useState("Todos os tipos");
  const [financeKind, setFinanceKind] = useState<"receita" | "despesa">("receita");
  const [financePayment, setFinancePayment] = useState<"Pendente" | "Recebido" | "Pago">("Pendente");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const scope = await sophRequest<Scope>("scope");
      setCompany(scope.company.name);
      const resource = isSales ? "sales" : "finance";
      if (isSales) {
        const [s, c, p] = await Promise.all([loadPages<Sale>("sales"), loadPages<Contact>("contacts"), loadPages<Product>("products")]);
        setSales(s); setContacts(c.filter(item => item.tipo === "cliente")); setProducts(p);
      } else {
        setEntries(await loadPages<Entry>(resource));
      }
    } catch (e) {
      setCompany(""); setError(e instanceof Error ? e.message : "Não foi possível carregar os dados.");
    } finally { setLoading(false); }
  }, [isSales]);
  useEffect(() => { setCompany(""); setSales([]); setEntries([]); setCreateOpen(false); void load(); }, [load]);

  const totalSelected = useMemo(() => lines.reduce((total, line) => {
    const product = products.find(item => item.id === line.produto_id);
    return total + (product ? Number(product.preco) * line.quantidade : 0);
  }, 0), [lines, products]);


  const inPeriod = (value: string) => {
    if (period === "all") return true;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + (period === "previous" ? -1 : 0);
    const test = new Date(value);
    return Number.isFinite(test.getTime()) && test.getFullYear() === new Date(year, month, 1).getFullYear()
      && test.getMonth() === new Date(year, month, 1).getMonth();
  };
  const filteredSales = sales.filter(s => inPeriod(s.created_at)
      && (statusFilter === "Todos os status" || s.status === statusFilter)
      && [s.id, s.cliente_nome, s.forma_pagamento].join(" ").toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")))
    .sort((a, b) => sort === "Mais antigas"
      ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at));
  const periodSales = sales.filter(s => inPeriod(s.created_at));
  const revenue = periodSales.reduce((sum, item) => sum + Number(item.valor_total), 0);
  const productLines = periodSales.reduce((sum, item) => sum + item.total_itens, 0);
  const salesMetrics: Metric[] = [
    ["Total de Vendas", String(periodSales.length), ShoppingCart, "cyan"],
    ["Faturamento", formatMoney(revenue), Database, "green"],
    ["Ticket Médio", formatMoney(periodSales.length ? revenue / periodSales.length : 0), Tag, "purple"],
    ["Itens nas Vendas", String(productLines), ChartNoAxesColumnIncreasing, "coral"],
  ];
  const periodEntries = entries.filter(e => inPeriod(e.date));
  const filteredEntries = periodEntries.filter(e =>
    (financeKindFilter === "Todos os tipos" || (financeKindFilter === "Receitas" ? e.type === "receita" : e.type === "despesa"))
    && (statusFilter === "Todos os status" || e.status === statusFilter)
    && [e.descricao, e.category].join(" ").toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")))
    .sort((a, b) => sort === "Mais antigas" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  const sumEntries = (type: Entry["type"], status?: Entry["status"]) => periodEntries.filter(e =>
    e.type === type && (!status || e.status === status)).reduce((sum, e) => sum + Number(e.value), 0);
  const balance = sumEntries("receita", "Recebido") - sumEntries("despesa", "Pago");
  const financeMetrics: Metric[] = [
    ["Contas a Receber", formatMoney(sumEntries("receita", "Pendente")), Database, "green"],
    ["Contas a Pagar", formatMoney(sumEntries("despesa", "Pendente")), CreditCard, "coral"],
    ["Saldo em Caixa", formatMoney(balance), Wallet, "blue"],
    ["Despesas do Período", formatMoney(sumEntries("despesa")), ChartNoAxesColumnIncreasing, "purple"],
  ];
  const openFinance = (kind: "receita" | "despesa", paid: boolean) => {
    setFinanceKind(kind);
    setFinancePayment(paid ? (kind === "receita" ? "Recebido" : "Pago") : "Pendente");
    setError(""); setCreateOpen(true);
  };
  const operations: Action[] = isSales
    ? [
      ["Nova venda", Plus, "cyan sg-bright", () => { setError(""); setCreateOpen(true); }],
      ["Vendas do período", CalendarDays, "blue", () => document.getElementById("sg-real-filters")?.scrollIntoView({ block: "start" })],
      ["Relatórios", ChartNoAxesColumnIncreasing, "purple", () => setFeedback(`${filteredSales.length} vendas filtradas · ${formatMoney(filteredSales.reduce((sum, item) => sum + Number(item.valor_total), 0))}`)],
      ["Clientes", UsersRound, "outline", () => navigate("/gestao/soph-gestao/contatos")],
    ]
    : [
      ["Nova receita", Plus, "cyan sg-bright", () => openFinance("receita", true)],
      ["Nova despesa", Plus, "coral sg-bright", () => openFinance("despesa", true)],
      ["Contas a receber", List, "blue", () => openFinance("receita", false)],
      ["Contas a pagar", List, "purple", () => openFinance("despesa", false)],
    ];

  async function saleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const values = new FormData(event.currentTarget);
    if (lines.some(line => !line.produto_id || !Number.isInteger(line.quantidade) || line.quantidade < 1)
      || new Set(lines.map(line => line.produto_id)).size !== lines.length) {
      setError("Confira os produtos, quantidades e itens repetidos."); return;
    }
    setSaving(true); setError(""); setFeedback("");
    try {
      await sophRequest("sales", "POST", {
        cliente_id: String(values.get("cliente_id") ?? ""),
        itens: lines, forma_pagamento: String(values.get("forma_pagamento") ?? "Pix"),
        status: String(values.get("status") ?? "Recebido"),
        ...(values.get("data_vencimento") ? { data_vencimento: String(values.get("data_vencimento")) } : {}),
      });
      setFeedback("Venda registrada com sucesso. Estoque e lançamento financeiro atualizados.");
      setCreateOpen(false); setLines([blankLine()]); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Erro ao registrar venda."); }
    finally { setSaving(false); }
  }
  async function financeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    setSaving(true); setError(""); setFeedback("");
    try {
      await sophRequest("finance", "POST", {
        type: String(form.get("type")),
        descricao: String(form.get("descricao") ?? "").trim(),
        value: String(form.get("value") ?? "").replace(",", "."),
        date: String(form.get("date") ?? ""),
        category: String(form.get("category") ?? "").trim(),
        status: String(form.get("status") ?? "Pendente"),
      });
      setFeedback("Lançamento salvo no banco.");
      setCreateOpen(false); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Erro ao salvar lançamento."); }
    finally { setSaving(false); }
  }
  async function settle(entry: Entry) {
    if (saving) return;
    setSaving(true); setError(""); setFeedback("");
    try {
      await sophRequest("finance", "PATCH", undefined, { id: entry.id });
      setFeedback("Pagamento ou recebimento confirmado."); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Não foi possível confirmar."); }
    finally { setSaving(false); }
  }
  return <section className="space-y-5" aria-label={isSales ? "Vendas reais" : "Financeiro real"}>
    <p className="text-sm text-cyan-100">Empresa: <strong>{company || "Aguardando autorização"}</strong> · Dados reais do ERP, separados por empresa.</p>
    {error && <p role="alert" className="sg-panel rounded-xl border border-amber-400/50 p-4 text-amber-100">{error}</p>}
    {feedback && <p role="status" className="sg-panel rounded-xl border border-cyan-400/40 p-4 text-cyan-100">{feedback}</p>}
    {loading && <p role="status" className="sg-panel p-4 text-cyan-100">Consultando registros…</p>}
    {company && !loading && <>
      <Metrics items={isSales ? salesMetrics : financeMetrics} />
      <QuickActions items={operations} />
    </>}
    {createOpen && company && (isSales ? <form onSubmit={saleSubmit} className="grid gap-4 rounded-xl border border-cyan-400/30 p-5">
      <h3 className="text-lg font-semibold text-white">Nova venda</h3>
      <label className={labelClass}>Cliente
        <select name="cliente_id" required className={inputClass} defaultValue=""><option value="">Selecione</option>
          {contacts.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select></label>
      {lines.map((line, index) => <div key={index} className="grid grid-cols-1 gap-3 rounded-xl border border-white/15 p-3 md:grid-cols-[2fr_1fr_auto]">
        <label className={labelClass}>Produto
          <select className={inputClass} required value={line.produto_id} onChange={e => setLines(prev => prev.map((x, i) => i === index ? {...x, produto_id:e.target.value} : x))}>
            <option value="">Selecione</option>{products.map(p => <option key={p.id} value={p.id}>{p.nome} · {p.quantidade} un. · {formatMoney(p.preco)}</option>)}
          </select></label>
        <label className={labelClass}>Quantidade
          <input type="number" min={1} max={10000} step={1} required value={line.quantidade}
            className={inputClass} onChange={e => setLines(prev => prev.map((x,i) => i === index ? {...x,quantidade:Number(e.target.value)}:x))} />
        </label>
        <button type="button" disabled={lines.length === 1} className="rounded-xl border border-white/25 px-4 text-white disabled:opacity-50"
          onClick={() => setLines(prev => prev.filter((_, i) => i !== index))}>Remover</button>
      </div>)}
      <button type="button" disabled={lines.length >= 8} className="justify-self-start rounded-xl border border-cyan-400/60 px-4 py-2 text-cyan-100 disabled:opacity-50"
        onClick={() => setLines(prev => [...prev, blankLine()])}>Adicionar produto</button>
      <div className="grid gap-4 md:grid-cols-3">
        <label className={labelClass}>Forma de pagamento
          <select name="forma_pagamento" className={inputClass}><option>Pix</option><option>Dinheiro</option><option>Cartão</option><option>Boleto</option></select>
        </label>
        <label className={labelClass}>Recebimento
          <select name="status" className={inputClass}><option value="Recebido">Recebido</option><option value="Pendente">Pendente</option></select>
        </label>
        <label className={labelClass}>Vencimento, se houver
          <input type="date" name="data_vencimento" className={inputClass} />
        </label>
      </div>
      <p className="font-semibold text-cyan-100">Total estimado: {formatMoney(totalSelected)}</p>
      <p className="text-sm text-slate-200">O total definitivo será calculado no servidor. Após confirmar, a venda, o estoque e a receita serão registrados juntos.</p>
      <OperationButton disabled={saving || !contacts.length || !products.length}>{saving?"Registrando…":"Confirmar venda"}</OperationButton>
    </form> : <form onSubmit={financeSubmit} className="grid gap-4 rounded-xl border border-cyan-400/30 p-5 md:grid-cols-2">
      <h3 className="text-lg font-semibold text-white md:col-span-2">Novo lançamento</h3>
      <label className={labelClass}>Natureza
        <select name="type" key={financeKind} defaultValue={financeKind} className={inputClass}><option value="receita">Receita</option><option value="despesa">Despesa</option></select>
      </label>
      <label className={labelClass}>Status
        <select name="status" key={financeKind+financePayment} defaultValue={financePayment} className={inputClass}><option value="Pendente">Pendente</option><option value="Recebido">Recebido (receita)</option><option value="Pago">Pago (despesa)</option></select>
      </label>
      <label className={labelClass}>Descrição<input name="descricao" maxLength={250} required className={inputClass} /></label>
      <label className={labelClass}>Categoria<input name="category" maxLength={100} defaultValue="Geral" required className={inputClass} /></label>
      <label className={labelClass}>Valor (R$)<input name="value" placeholder="0,00" required className={inputClass} /></label>
      <label className={labelClass}>Data<input name="date" type="date" defaultValue={dateNow()} required className={inputClass}/></label>
      <div className="md:col-span-2"><OperationButton disabled={saving}>{saving?"Salvando…":"Salvar lançamento"}</OperationButton></div>
    </form>)}

    {company && !loading && (isSales ? <>
      <div id="sg-real-filters" className="sg-filters">
        <SearchField value={search} onChange={setSearch} placeholder="Buscar por nº, cliente ou pagamento..." />
        <SelectFilter label="Status" value={statusFilter} onChange={setStatusFilter} options={["Todos os status", ...Array.from(new Set(sales.map(s => s.status)))]} />
      </div>
      <div className="sg-sortline"><SelectFilter label="Ordenar vendas" icon={SlidersHorizontal} value={sort} onChange={setSort} options={["Mais recentes", "Mais antigas"]} /></div>
      <Records key={search+statusFilter+sort+period} name="Vendas"
        headers={["Nº Venda", "Data", "Cliente", "Itens", "Valor", "Pagamento", "Status", "Ações"]}
        rows={filteredSales.map(sale => ({
          id: sale.id,
          cells: [
            <span className="sg-person"><ShoppingCart/><b>{sale.id.slice(0,8).toUpperCase()}</b></span>,
            new Date(sale.created_at).toLocaleDateString("pt-BR"),
            <b>{sale.cliente_nome}</b>,sale.total_itens,
            <b>{formatMoney(sale.valor_total)}</b>,
            <Badge label={sale.forma_pagamento || "Não informado"} color="cyan"/>,
            <Badge label={sale.status}/>,
            <RowActions name={sale.id} view={() => setFeedback(`Venda ${sale.id.slice(0,8)} · ${sale.cliente_nome} · ${formatMoney(sale.valor_total)} · ${sale.status}. Alterações de vendas concluídas não são permitidas.`)} />,
          ],
          mobile: <div className="sg-mobile-record" key={sale.id}><ShoppingCart/><span><b>{sale.cliente_nome}</b><small>{new Date(sale.created_at).toLocaleDateString("pt-BR")} · {sale.forma_pagamento}</small></span><span><b>{formatMoney(sale.valor_total)}</b><Badge label={sale.status}/></span></div>,
        }))} />
    </> : <>
      <div className="sg-filters">
        <SearchField value={search} onChange={setSearch} placeholder="Buscar descrição ou categoria..." />
        <SelectFilter label="Tipo" value={financeKindFilter} onChange={setFinanceKindFilter} options={["Todos os tipos", "Receitas", "Despesas"]} />
        <SelectFilter label="Status" value={statusFilter} onChange={setStatusFilter} options={["Todos os status", "Pendente", "Recebido", "Pago"]} />
      </div>
      <div className="sg-sortline"><SelectFilter label="Ordenar lançamentos" icon={SlidersHorizontal} value={sort} onChange={setSort} options={["Mais recentes", "Mais antigas"]} /></div>
      <Records key={search+statusFilter+sort+financeKindFilter+period} name="Lançamentos"
        headers={["Data", "Descrição", "Categoria", "Valor", "Status", "Ações"]}
        rows={filteredEntries.map(entry => ({
          id: entry.id,
          cells: [entry.date, <b>{entry.descricao}</b>, <Badge label={entry.category} color="cyan"/>,
            <b>{entry.type === "despesa" ? "− " : "+ "}{formatMoney(entry.value)}</b>,
            <Badge label={entry.status}/>,
            entry.status === "Pendente" && !entry.venda_id
              ? <button type="button" className="sg-action sg-cyan" disabled={saving} onClick={() => void settle(entry)}>Confirmar</button>
              : <span>—</span>,
          ],
          mobile: <div className="sg-mobile-record" key={entry.id}>{entry.type === "despesa" ? <ArrowDown/> : <ArrowUp/>}<span><b>{entry.descricao}</b><small>{entry.date} · {entry.category}</small></span><span><b>{formatMoney(entry.value)}</b><Badge label={entry.status}/></span></div>,
        }))} />
    </>)}
  </section>;
}
