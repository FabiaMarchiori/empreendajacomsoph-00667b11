import type { ErpCatalogScope } from "./erp-catalog-data.ts";

const monthPattern = /^(20[0-9]{2}|21[0-9]{2})-(0[1-9]|1[0-2])$/;
export type DashboardMonth = {
  month: string;
  label: string;
  income: number;
  expense: number;
};
export type DashboardCategory = { label: string; value: number };
export type DashboardProduct = { id: string; name: string; sku: string | null; stock: number; minimum: number };
export type DashboardReceivable = { label: string; value: number; count: number };
export type DashboardReport = {
  companyId: string;
  period: string;
  revenue: number;
  expenses: number;
  result: number;
  receivable: number;
  payable: number;
  salesCount: number;
  itemsSold: number;
  ticketAverage: number;
  months: DashboardMonth[];
  categories: DashboardCategory[];
  inventory: DashboardProduct[];
  receivables: { overdue: DashboardReceivable; upcoming: DashboardReceivable };
};
export type DashboardResult = { status: number; dashboard?: DashboardReport; error?: string };

type TotalsRow = { sales_count: string; revenue: string; items_sold: string };
type CashRow = { income: string; expense: string; receivable: string; payable: string;
  overdue_count: string; overdue_value: string; upcoming_count: string; upcoming_value: string };
type SeriesRow = { month: string; type: string; value: string };
type CategoryRow = { label: string; value: string };
type ProductRow = { id: string; name: string; sku: string | null; stock: number; minimum: number };

function numberFromSql(value: string | number | null): number {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n) || n < 0) throw new Error("INVALID_AGGREGATE");
  return n;
}
export function validDashboardMonth(month: unknown): month is string {
  return typeof month === "string" && monthPattern.test(month);
}
export function monthSequence(end: string, count = 6): string[] {
  if (!validDashboardMonth(end)) throw new Error("INVALID_PERIOD");
  const [year, month] = end.split("-").map(Number);
  return Array.from({length:count},(_,i)=>{
    const date = new Date(Date.UTC(year, month-1-(count-1-i), 1));
    return date.toISOString().slice(0,7);
  });
}
const monthName = (month: string) =>
  new Intl.DateTimeFormat("pt-BR", {month:"short",timeZone:"UTC"}).format(new Date(month+"-01T12:00:00Z")).replace(".","");

export async function loadDashboard(db: ErpCatalogScope, companyId: string, period: unknown): Promise<DashboardResult> {
  if (!validDashboardMonth(period)) return {status:400,error:"INVALID_PERIOD"};
  // Filter by São Paulo calendar dates; the legacy finance.date field is YYYY-MM-DD text.
  const endDate = new Date(Date.UTC(Number(period.slice(0,4)),Number(period.slice(5,7)),1)).toISOString().slice(0,10);
  const startDate = period+"-01";
  const sales = (await db.query<TotalsRow>(`
    select count(v.id)::text as sales_count,
      coalesce(sum(v.valor_total),0)::text as revenue,
      coalesce(sum((select sum(i.quantidade) from public.itens_venda i where i.venda_id=v.id)),0)::text as items_sold
    from public.vendas v
    where v.empresa_id=$1::uuid
      and (v.created_at at time zone 'America/Sao_Paulo')::date >= $2::date
      and (v.created_at at time zone 'America/Sao_Paulo')::date < $3::date
      and v.status='concluida'`,[companyId,startDate,endDate])).rows[0];
  const finance = (await db.query<CashRow>(`
    select
      coalesce(sum(value) filter (where type='receita' and status='Recebido' and date >= $2 and date < $3),0)::text income,
      coalesce(sum(value) filter (where type='despesa' and status='Pago' and date >= $2 and date < $3),0)::text expense,
      coalesce(sum(value) filter (where type='receita' and status='Pendente'),0)::text receivable,
      coalesce(sum(value) filter (where type='despesa' and status='Pendente'),0)::text payable,
      count(*) filter (where type='receita' and status='Pendente' and date < $4)::text overdue_count,
      coalesce(sum(value) filter (where type='receita' and status='Pendente' and date < $4),0)::text overdue_value,
      count(*) filter (where type='receita' and status='Pendente' and date >= $4)::text upcoming_count,
      coalesce(sum(value) filter (where type='receita' and status='Pendente' and date >= $4),0)::text upcoming_value
    from public.financeiro where empresa_id=$1::uuid`,
    [companyId,startDate,endDate,(() => {
      const parts = new Intl.DateTimeFormat("en-US", {timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
      const part = (type: string) => parts.find(p=>p.type===type)?.value ?? "";
      return `${part("year")}-${part("month")}-${part("day")}`;
    })()])).rows[0];
  const sequence=monthSequence(period,6);
  const seriesStart=sequence[0]+"-01";
  const moneySeries=(await db.query<SeriesRow>(`
    select substring(date from 1 for 7) as month, type,
      coalesce(sum(value),0)::text value
    from public.financeiro
    where empresa_id=$1::uuid and date >= $2 and date < $3
      and ((type='receita' and status='Recebido') or (type='despesa' and status='Pago'))
    group by substring(date from 1 for 7),type`,[companyId,seriesStart,endDate])).rows;
  const categoryRows=(await db.query<CategoryRow>(`
    select coalesce(p.categoria,'Sem categoria') as label,
      coalesce(sum(i.subtotal),0)::text value
    from public.itens_venda i
    join public.vendas v on v.id=i.venda_id
    join public.produtos p on p.id=i.produto_id and p.empresa_id=v.empresa_id
    where v.empresa_id=$1::uuid and v.status='concluida'
      and (v.created_at at time zone 'America/Sao_Paulo')::date >= $2::date
      and (v.created_at at time zone 'America/Sao_Paulo')::date < $3::date
    group by coalesce(p.categoria,'Sem categoria') order by sum(i.subtotal) desc limit 8`,
    [companyId,startDate,endDate])).rows;
  const attention=(await db.query<ProductRow>(`
    select id,nome as name,sku,quantidade as stock,coalesce(estoque_minimo,0) as minimum
    from public.produtos where empresa_id=$1::uuid
      and quantidade <= greatest(coalesce(estoque_minimo,0),0)
    order by quantidade asc,id limit 5`,[companyId])).rows;
  const revenue=numberFromSql(sales.revenue);
  const expenses=numberFromSql(finance.expense);
  const salesCount=numberFromSql(sales.sales_count);
  const chart = sequence.map(month=>{
    const sums=(type:string)=>moneySeries.filter(r=>r.month===month && r.type===type)
      .reduce((total,r)=>total+numberFromSql(r.value),0);
    return {month,label:monthName(month),income:sums("receita"),expense:sums("despesa")};
  });
  return {status:200,dashboard:{
    companyId,period,revenue,expenses,result:revenue-expenses,
    receivable:numberFromSql(finance.receivable),payable:numberFromSql(finance.payable),
    salesCount,itemsSold:numberFromSql(sales.items_sold),
    ticketAverage:salesCount?revenue/salesCount:0,
    months:chart,categories:categoryRows.map(r=>({label:r.label,value:numberFromSql(r.value)})),
    inventory:attention,
    receivables:{
      overdue:{label:"Vencidos",count:numberFromSql(finance.overdue_count),value:numberFromSql(finance.overdue_value)},
      upcoming:{label:"Próximos vencimentos",count:numberFromSql(finance.upcoming_count),value:numberFromSql(finance.upcoming_value)},
    },
  }};
}
