import { useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight, CalendarDays, CalendarClock, ChartNoAxesColumnIncreasing, ChevronRight, CircleAlert,
  Coins, CreditCard, Database, HandCoins, Package, PieChart, ReceiptText, ShoppingCart, Target, Zap,
} from "lucide-react";
import { sophRequest } from "../api/soph-api";
import type { DashboardReport } from "../server/erp-dashboard";
import "./overview.css";

const money = new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const colors = ["#0cf2f7","#2ee98e","#bd79f7","#43aef7","#ff6388","#ffcd34","#e6f0fb","#009df8"];
function currentMonth(offset = 0): string {
  const now = new Date();
  // Scope accounting periods according to the local calendar in São Paulo.
  const parts = new Intl.DateTimeFormat("en-US",{year:"numeric",month:"2-digit",timeZone:"America/Sao_Paulo"}).formatToParts(now);
  const year=Number(parts.find(p=>p.type==="year")?.value);
  const month=Number(parts.find(p=>p.type==="month")?.value);
  const d=new Date(Date.UTC(year,month-1+offset,1));
  return d.toISOString().slice(0,7);
}
function amount(value: number): string { return money.format(value); }
function axisAmount(value: number): string {
  if (value === 0) return "0";
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace(".0", "")}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace(".0", "")}K`;
  return String(Math.round(value));
}

export function RealDashboard({ previous = false }: { previous?: boolean }) {
  const navigate=useNavigate();
  const [report,setReport]=useState<DashboardReport|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const period=currentMonth(previous?-1:0);
  useEffect(()=>{
    let active=true;
    setLoading(true);setError("");setReport(null);
    sophRequest<{status:number;dashboard:DashboardReport}>("dashboard","GET",undefined,{period}).then(data=>{
      if(active)setReport(data.dashboard);
    }).catch(cause=>{
      if(active)setError(cause instanceof Error?cause.message:"Não foi possível consultar o painel.");
    }).finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[period]);
  const metrics = [
    {label:"Faturamento do período",value:report?.revenue??0,icon:Database,color:"cyan"},
    {label:"Despesas do período",value:report?.expenses??0,icon:CreditCard,color:"coral"},
    {label:"Resultado estimado",value:report?.result??0,icon:ChartNoAxesColumnIncreasing,color:"green"},
    {label:"Contas a receber",value:report?.receivable??0,icon:HandCoins,color:"purple"},
  ];
  const actions = [
    {label:"Nova venda",icon:ShoppingCart,color:"cyan",path:"vendas"},
    {label:"Registrar compra",icon:Package,color:"blue",path:"produtos-estoque"},
    {label:"Nova despesa",icon:ReceiptText,color:"coral",path:"financeiro"},
    {label:"Consultar recebimentos",icon:Coins,color:"purple",path:"financeiro"},
  ];
  const categories = report?.categories??[];
  const categoryTotal=categories.reduce((sum,c)=>sum+c.value,0);
  let accumulated=0;
  const gradient=categories.map(({value},i)=>{
    const start=accumulated;
    accumulated+=categoryTotal?value/categoryTotal*100:0;
    return `${colors[i%colors.length]} ${start}% ${accumulated}%`;
  }).join(", ");
  const max= Math.max(1,...(report?.months??[]).flatMap(m=>[m.income,m.expense]));
  const receivables=[
    {label:"Vencidos",icon:CircleAlert,color:"coral",value:report?.receivables.overdue.value??0,count:report?.receivables.overdue.count??0},
    {label:"Próximos vencimentos",icon:CalendarClock,color:"green",value:report?.receivables.upcoming.value??0,count:report?.receivables.upcoming.count??0},
  ];
  return <div aria-label="Visão geral real">
    {loading && <p className="sg-panel p-5 text-cyan-100" role="status">Carregando indicadores reais…</p>}
    {error && <p className="sg-panel p-5 text-amber-100" role="alert">{error} Nenhum dado de demonstração será mostrado.</p>}
    {report && <>
      <p className="text-sm text-cyan-100 mb-4">Indicadores reais da sua empresa · {period.split("-").reverse().join("/")}</p>
      <section className="sg-metrics" aria-label="Indicadores do período">
        {metrics.map(({label,value,icon:Icon,color})=><article className={`sg-metric sg-${color}`} key={label}>
          <Icon className="sg-metric-icon" aria-hidden="true"/><div><h2>{label}</h2><strong>{amount(value)}</strong></div>
        </article>)}
      </section>
      <section className="sg-actions sg-panel" aria-label="Ações rápidas">
        <h2><Zap/> Ações rápidas:</h2>
        {actions.map(({label,icon:Icon,color,path})=><button type="button" key={label} className={`sg-action sg-${color}`} onClick={()=>navigate(`/gestao/soph-gestao/${path}`)}>
          <Icon/><span>{label}</span><ChevronRight/>
        </button>)}
      </section>
      <div className="sg-dashboard">
        <section className="sg-panel sg-cash" aria-labelledby="sg-real-cash-title">
          <div className="sg-chart-header"><h2 id="sg-real-cash-title"><ChartNoAxesColumnIncreasing/> Entradas x Saídas</h2>
            <div className="sg-chart-key"><span><i/>Entradas (R$)</span><span><i/>Saídas (R$)</span></div>
          </div>
          <figure className="sg-bars" aria-label="Recebimentos e despesas pagos nos últimos seis meses">
            <div className="sg-axis" aria-hidden="true">{[100,80,60,40,20,0].map(percent=><span key={percent}>{axisAmount(max*percent/100)}</span>)}</div>
            <div className="sg-plot">
              {report.months.map(m=><div key={m.month} className="sg-month" role="group"
                aria-label={`${m.label}: entradas ${amount(m.income)}; saídas ${amount(m.expense)}`}>
                <i style={{height:`${m.income/max*100}%`}}/><i style={{height:`${m.expense/max*100}%`}}/>
                <span>{m.label}</span>
              </div>)}
            </div>
          </figure>
        </section>
        <section className="sg-panel sg-categories" aria-labelledby="sg-real-categories-title">
          <h2 id="sg-real-categories-title"><PieChart/> Vendas por Categoria</h2>
          {categoryTotal===0?<p className="sg-empty">Nenhuma venda por categoria neste período.</p>
            :<div className="sg-category-body"><div className="sg-donut"
              style={{"--category-gradient":gradient} as CSSProperties}>
              <div><strong>{amount(categoryTotal)}</strong><span>Produtos vendidos</span></div>
            </div>
            <ul>{categories.map((item,i)=><li key={item.label}>
              <i style={{backgroundColor:colors[i%colors.length]}}/>
              <span>{item.label}</span><b>{Math.round(item.value/categoryTotal*100)}%</b>
            </li>)}</ul></div>}
        </section>
        <section className="sg-panel sg-receivables">
          <h2><CalendarDays/> Recebimentos</h2>
          <div className="sg-receivable-list">
            {receivables.map(({label,icon:Icon,color,value,count})=><button type="button" key={label}
              className={`sg-receivable sg-${color}`} onClick={()=>navigate("/gestao/soph-gestao/financeiro")}>
              <Icon/><b>{label}</b><strong>{amount(value)}</strong><small>{count} contas</small><ChevronRight/>
            </button>)}
          </div>
        </section>
        <section className="sg-panel sg-summary">
          <h2><Target/><span>Resumo<br/> do período</span></h2>
          {[
            ["Vendas",String(report.salesCount)],
            ["Ticket médio",amount(report.ticketAverage)],
            ["Itens vendidos",String(report.itemsSold)],
          ].map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}
        </section>
        <section className="sg-panel sg-inventory">
          <div className="sg-inventory-title"><h2><Package/> Estoque em atenção</h2>
            <button type="button" onClick={()=>navigate("/gestao/soph-gestao/produtos-estoque")}>Ver estoque <ArrowRight/></button>
          </div>
          <div className="sg-stock-list">
            {report.inventory.length===0?<p className="sg-empty">Nenhum produto com estoque baixo.</p>
            :report.inventory.map(item=><button type="button" key={item.id} onClick={()=>navigate("/gestao/soph-gestao/produtos-estoque")}>
              <span className="sg-product-icon"><Package size={26}/></span>
              <span><b>{item.name}</b><small>SKU: {item.sku||"Não cadastrado"}</small></span>
              <strong>{item.stock} un.</strong><ChevronRight/>
            </button>)}
          </div>
        </section>
      </div>
    </>}
  </div>;
}
