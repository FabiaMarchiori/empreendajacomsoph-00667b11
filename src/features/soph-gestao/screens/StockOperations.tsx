import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, CircleCheck, Package, ReceiptText, X } from "lucide-react";
import { sophRequest } from "../api/soph-api";
import { Badge } from "./ErpScreen";

export type StockProduct = {id:string;nome:string;sku:string|null;custo:string|null;quantidade:number|null};
type Contact = {id:string;nome:string;tipo:string};
type List<T> = {status:number;records:T[];next:string|null};
type Purchase = {id:string;fornecedor_nome:string;valor_total:string;data_compra:string;quantidade_itens:number;status:string};
type Movement = {id:string;produto_nome:string;origem:"compra"|"ajuste";quantidade_anterior:number;quantidade_posterior:number;variacao:number;motivo:string;registrado_em:string};
type PurchaseLine = {produto_id:string;quantidade:number;valor_unitario:string};
type Mode = "purchase" | "adjust";
type Props = {mode:Mode;products:StockProduct[];onClose:()=>void;onSaved:()=>Promise<void>};

const field="min-h-11 w-full rounded-xl border border-white/20 bg-[#061728] px-3 py-2.5 text-white";
const label="grid gap-1 text-sm text-white";
const money=(n:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n);
const dateToday=()=>{
  const parts = new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const part=(type:string)=>parts.find(p=>p.type===type)?.value??"";
  return `${part("year")}-${part("month")}-${part("day")}`;
};
async function firstPage<T>(resource:"contacts"|"purchases"|"stock"):Promise<T[]>{
  const results:List<T>=await sophRequest<List<T>>(resource);
  return results.records;
}
function entry():PurchaseLine{return {produto_id:"",quantidade:1,valor_unitario:""};}
export function StockOperations({mode,products,onClose,onSaved}:Props){
  const [suppliers,setSuppliers]=useState<Contact[]>([]);
  const [purchases,setPurchases]=useState<Purchase[]>([]);
  const [movements,setMovements]=useState<Movement[]>([]);
  const [lines,setLines]=useState<PurchaseLine[]>([entry()]);
  const [productId,setProductId]=useState("");
  const [quantity,setQuantity]=useState("");
  const [reason,setReason]=useState("");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const [currentMode,setCurrentMode]=useState(mode);
  useEffect(()=>{setCurrentMode(mode);setError("");setSuccess("");},[mode]);
  const refresh = useCallback(async()=>{
    setLoading(true);
    try{
      const [contacts,orders,entries]=await Promise.all([
        firstPage<Contact>("contacts"),firstPage<Purchase>("purchases"),firstPage<Movement>("stock"),
      ]);
      setSuppliers(contacts.filter(c=>c.tipo==="fornecedor"));
      setPurchases(orders);
      setMovements(entries);
    }catch(e){setError(e instanceof Error?e.message:"Não foi possível consultar o histórico.");}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{void refresh();},[refresh]);

  const selected=products.find(p=>p.id===productId);
  const estimate=useMemo(()=>lines.reduce((sum,l)=>{
    const unit=Number(l.valor_unitario);
    return sum+(Number.isFinite(unit)&&unit>0&&Number.isInteger(l.quantidade)&&l.quantidade>0?unit*l.quantidade:0);
  },0),[lines]);
  function selectProduct(id:string){
    setProductId(id);
    const found=products.find(p=>p.id===id);
    setQuantity(found?String(found.quantidade??0):"");
  }
  function changeLine(index:number,id:string){
    const product=products.find(p=>p.id===id);
    setLines(prev=>prev.map((l,i)=>i===index?{...l,produto_id:id,valor_unitario:product?.custo||""}:l));
  }
  async function submitPurchase(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(saving)return;
    const form=new FormData(event.currentTarget);
    if(lines.some(l=>!l.produto_id||!Number.isSafeInteger(l.quantidade)||l.quantidade<=0||!/^\d+(\.\d{1,2})?$/.test(l.valor_unitario))||
      new Set(lines.map(l=>l.produto_id)).size!==lines.length){
      setError("Confira os produtos, valores, quantidades e itens repetidos.");return;
    }
    setSaving(true);setError("");setSuccess("");
    try{
      await sophRequest("purchases","POST",{
        fornecedor_id:String(form.get("fornecedor_id")||""),
        data_compra:String(form.get("data_compra")||""),
        forma_pagamento:String(form.get("forma_pagamento")||"Pix"),
        observacao:String(form.get("observacao")||"").trim(),
        itens:lines,
      });
      setSuccess("Compra salva no banco, estoque atualizado e despesa registrada.");
      setLines([entry()]);
      await Promise.all([onSaved(),refresh()]);
    }catch(e){setError(e instanceof Error?e.message:"Não foi possível registrar a compra.");}
    finally{setSaving(false);}
  }
  async function submitAdjustment(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(saving)return;
    const changed=Number(quantity);
    if(!selected||!Number.isInteger(changed)||changed<0||changed>1_000_000||reason.trim().length<5){
      setError("Selecione um produto e informe a quantidade correta e o motivo do ajuste.");return;
    }
    setSaving(true);setError("");setSuccess("");
    try{
      await sophRequest("stock","POST",{
        produto_id:selected.id,quantidade_esperada:selected.quantidade??0,
        quantidade_nova:changed,motivo:reason.trim(),
      });
      setSuccess("Estoque atualizado e movimentação auditada com sucesso.");
      setProductId("");setQuantity("");setReason("");
      await Promise.all([onSaved(),refresh()]);
    }catch(e){setError(e instanceof Error?e.message:"Não foi possível ajustar o estoque.");}
    finally{setSaving(false);}
  }
  return <section className="sg-panel space-y-5 rounded-2xl border border-cyan-400/30 p-5 md:p-6" aria-label="Operações reais de estoque">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl font-semibold text-white">{currentMode==="purchase"?"Registrar compra de estoque":"Ajustar estoque"}</h2>
        <p className="text-sm text-cyan-100">Os registros são permanentes, associados à sua empresa e acompanhados de histórico.</p></div>
      <button type="button" className="sg-action sg-outline" onClick={onClose}><X size={18}/> Fechar</button>
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={()=>{setCurrentMode("purchase");setError("");}} aria-pressed={currentMode==="purchase"}
        className={`sg-action ${currentMode==="purchase"?"sg-cyan":"sg-outline"}`}><ReceiptText/> Compra</button>
      <button type="button" onClick={()=>{setCurrentMode("adjust");setError("");}} aria-pressed={currentMode==="adjust"}
        className={`sg-action ${currentMode==="adjust"?"sg-purple":"sg-outline"}`}><Package/> Ajuste de estoque</button>
    </div>
    {loading&&<p role="status" className="text-cyan-100">Consultando fornecedores e histórico…</p>}
    {error&&<p role="alert" className="rounded-xl border border-amber-400/40 p-3 text-amber-100">{error}</p>}
    {success&&<p role="status" className="rounded-xl border border-emerald-400/40 p-3 text-emerald-100"><CircleCheck className="inline" size={18}/> {success}</p>}

    {currentMode==="purchase"?
      <form onSubmit={e=>void submitPurchase(e)} className="grid gap-4" aria-label="Nova compra de estoque">
        <div className="grid gap-3 md:grid-cols-3">
          <label className={label}>Fornecedor
            <select required name="fornecedor_id" defaultValue="" className={field}>
              <option value="">Selecione um fornecedor</option>
              {suppliers.map(s=><option key={s.id} value={s.id}>{s.nome}</option>)}
            </select>
          </label>
          <label className={label}>Data da compra
            <input type="date" name="data_compra" required defaultValue={dateToday()} className={field}/>
          </label>
          <label className={label}>Pagamento
            <select name="forma_pagamento" className={field}>
              {["Pix","Dinheiro","Cartão","Boleto","Transferência"].map(v=><option key={v}>{v}</option>)}
            </select>
          </label>
        </div>
        <h3 className="font-semibold text-white">Produtos adquiridos</h3>
        {lines.map((item,index)=><div key={index} className="grid gap-3 rounded-xl border border-white/15 p-3 md:grid-cols-[2fr_1fr_1fr_auto]">
          <label className={label}>Produto
            <select required value={item.produto_id} onChange={e=>changeLine(index,e.target.value)} className={field}>
              <option value="">Selecione</option>
              {products.map(p=><option key={p.id} value={p.id}>{p.nome} · {p.quantidade??0} un.</option>)}
            </select></label>
          <label className={label}>Quantidade
            <input type="number" min={1} max={10000} required value={item.quantidade} className={field}
              onChange={e=>setLines(prev=>prev.map((l,i)=>i===index?{...l,quantidade:Number(e.target.value)}:l))}/>
          </label>
          <label className={label}>Custo unitário (R$)
            <input inputMode="decimal" required placeholder="10.50" value={item.valor_unitario} className={field}
              onChange={e=>setLines(prev=>prev.map((l,i)=>i===index?{...l,valor_unitario:e.target.value.replace(",",".")}:l))}/>
          </label>
          <button type="button" disabled={lines.length===1} className="self-end rounded-xl border border-white/30 p-3 text-white disabled:opacity-40"
            onClick={()=>setLines(prev=>prev.filter((_,i)=>i!==index))}><X size={20}/></button>
        </div>)}
        <button type="button" disabled={lines.length>=30} className="sg-action sg-outline justify-self-start disabled:opacity-40"
          onClick={()=>setLines(prev=>[...prev,entry()])}>Adicionar produto</button>
        <label className={label}>Observação (opcional)
          <input name="observacao" maxLength={250} className={field} placeholder="Nota fiscal, referência ou observações"/>
        </label>
        <p className="text-cyan-100 font-semibold">Total estimado: {money(estimate)}</p>
        <p className="text-sm text-slate-200">Ao confirmar, a compra, o aumento de estoque, o histórico e a despesa paga serão registrados juntos. Não é possível desfazer pelo aplicativo nesta etapa.</p>
        <button disabled={loading||saving||suppliers.length===0||products.length===0} className="sg-action sg-cyan sg-bright justify-self-start disabled:opacity-40">
          {saving?"Salvando compra…":"Confirmar compra"}
        </button>
      </form>
    :<form onSubmit={e=>void submitAdjustment(e)} className="grid gap-4 md:grid-cols-2" aria-label="Ajuste auditável de estoque">
        <label className={label}>Produto
          <select value={productId} onChange={e=>selectProduct(e.target.value)} required className={field}>
            <option value="">Selecione um produto</option>
            {products.map(p=><option key={p.id} value={p.id}>{p.nome}</option>)}
          </select>
        </label>
        <label className={label}>Quantidade correta no estoque
          <input type="number" min={0} max={1000000} required value={quantity} onChange={e=>setQuantity(e.target.value)} className={field}/>
        </label>
        <div className="md:col-span-2 text-sm text-slate-200">
          {selected?<>Quantidade atual registrada: <strong>{selected.quantidade??0} unidades</strong>.
            A diferença será registrada no histórico.</>:"Selecione um produto para consultar a quantidade atual."}
        </div>
        <label className={`${label} md:col-span-2`}>Motivo obrigatório
          <textarea required minLength={5} maxLength={250} rows={2} value={reason} onChange={e=>setReason(e.target.value)} className={field}
            placeholder="Ex.: contagem física, avaria, perda, correção de registro"/>
        </label>
        <button disabled={loading||saving||!selected} className="sg-action sg-purple justify-self-start disabled:opacity-40">
          {saving?"Salvando ajuste…":"Confirmar ajuste de estoque"}
        </button>
    </form>}

    <div className="grid gap-5 lg:grid-cols-2">
      <div><h3 className="mb-2 font-semibold text-white">Compras recentes</h3>
        {purchases.length===0?<p className="text-sm text-slate-200">Nenhuma compra visível.</p>:
        purchases.slice(-8).reverse().map(p=><div key={p.id} className="flex justify-between gap-3 border-b border-white/10 py-2 text-sm text-slate-100">
          <span>{p.fornecedor_nome}<small className="block text-slate-300">{p.data_compra} · {p.quantidade_itens} produtos</small></span>
          <span className="text-cyan-100 font-semibold">{money(Number(p.valor_total))}</span>
        </div>)}
      </div>
      <div><h3 className="mb-2 font-semibold text-white">Histórico de movimentações</h3>
        {movements.length===0?<p className="text-sm text-slate-200">Nenhuma movimentação cadastrada nesta versão.</p>:
        movements.slice(-8).reverse().map(m=><div key={m.id} className="flex items-center justify-between gap-3 border-b border-white/10 py-2 text-sm text-slate-100">
          <div><b>{m.produto_nome}</b><small className="block text-slate-300">{m.motivo}</small>
            <small className="text-slate-300">{new Date(m.registrado_em).toLocaleDateString("pt-BR")}</small>
          </div><div className="text-right">
            <Badge label={m.origem==="compra"?"Compra":"Ajuste"}/>
            <span className="block text-cyan-100">{m.variacao>0?<ArrowUp className="inline" size={14}/>:<ArrowDown className="inline" size={14}/>} {m.quantidade_anterior} → {m.quantidade_posterior} un.</span>
          </div>
        </div>)}
      </div>
    </div>
  </section>;
}
