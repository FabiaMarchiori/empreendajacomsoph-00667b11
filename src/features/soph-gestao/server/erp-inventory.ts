import type { ErpCatalogScope } from "./erp-catalog-data.ts";
import { erpUuid } from "./erp-backend.ts";
import { centsString, moneyCents, validDate } from "./erp-sales-finance.ts";

type Db = ErpCatalogScope;
export type PurchaseSummary = {
  id:string; empresa_id:string; fornecedor_id:string; fornecedor_nome:string;
  data_compra:string; forma_pagamento:string; valor_total:string; status:string; created_at:string; quantidade_itens:number;
};
export type StockMovement = {
  id:string; empresa_id:string; produto_id:string; produto_nome:string; origem:"compra"|"ajuste";
  compra_id:string|null; quantidade_anterior:number; quantidade_posterior:number; variacao:number;
  motivo:string; registrado_em:string;
};
type ApiResult<T> = {status:number;error?:string;record?:T;records?:T[];next?:string|null};
const MAX_STOCK=1_000_000;
const MAX_LINES=30;
const note=(v:unknown,max=250)=>typeof v==="string"?v.trim().slice(0,max+1):"";
function numericInt(v:unknown,min:number,max:number):v is number{
  return typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
}
type PurchaseLine={produto_id:string;quantidade:number;valor_unitario:string};
type PurchaseInput={
 fornecedor_id:string; data_compra:string; forma_pagamento:string; observacao:string; itens:PurchaseLine[];
};
function parsePurchase(raw:unknown):PurchaseInput|null{
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
 const o=raw as Record<string,unknown>;
 if(typeof o.fornecedor_id!=="string"||!erpUuid.test(o.fornecedor_id)
   ||!validDate(o.data_compra)
   ||!["Pix","Dinheiro","Cartão","Boleto","Transferência"].includes(String(o.forma_pagamento))
   ||(o.observacao!=null && (typeof o.observacao!=="string"||o.observacao.length>250))
   ||!Array.isArray(o.itens)||o.itens.length<1||o.itens.length>MAX_LINES) return null;
 const distinct=new Set<string>();
 const lines:PurchaseLine[]=[];
 for(const item of o.itens){
   if(!item||typeof item!=="object"||Array.isArray(item))return null;
   const line=item as Record<string,unknown>;
   if(typeof line.produto_id!=="string"||!erpUuid.test(line.produto_id)
     ||!numericInt(line.quantidade,1,10000)
     ||typeof line.valor_unitario!=="string"||moneyCents(line.valor_unitario)===null
     ||distinct.has(line.produto_id.toLowerCase()))return null;
   distinct.add(line.produto_id.toLowerCase());
   lines.push({produto_id:line.produto_id.toLowerCase(),quantidade:line.quantidade,valor_unitario:line.valor_unitario});
 }
 return {
   fornecedor_id:o.fornecedor_id.toLowerCase(),data_compra:o.data_compra as string,
   forma_pagamento:o.forma_pagamento as string,observacao:note(o.observacao),
   itens:lines.sort((a,b)=>a.produto_id.localeCompare(b.produto_id)),
 };
}
function parseAdjustment(raw:unknown){
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
 const x=raw as Record<string,unknown>;
 if(typeof x.produto_id!=="string"||!erpUuid.test(x.produto_id)
  ||!numericInt(x.quantidade_esperada,0,MAX_STOCK)
  ||!numericInt(x.quantidade_nova,0,MAX_STOCK)
  ||x.quantidade_esperada===x.quantidade_nova
  ||typeof x.motivo!=="string"||x.motivo.trim().length<5||x.motivo.length>250) return null;
 return {produto_id:x.produto_id.toLowerCase(),quantidade_esperada:x.quantidade_esperada as number,
   quantidade_nova:x.quantidade_nova as number,motivo:x.motivo.trim()};
}
type Supplier={id:string;nome:string};
type Product={id:string;nome:string|null;quantidade:number;custo:string|null};
type PurchaseRecord={id:string;empresa_id:string;fornecedor_id:string;data_compra:string;forma_pagamento:string;valor_total:string;status:string;created_at:string};

export function createInventoryBackend(){
 return {
  async purchasesList(db:Db,companyId:string,after?:string):Promise<ApiResult<PurchaseSummary>>{
   if(after&&!erpUuid.test(after))return {status:400,error:"INVALID_CURSOR"};
   const rows=(await db.query<PurchaseSummary>(`
    select c.id,c.empresa_id,c.fornecedor_id,f.nome fornecedor_nome,c.data_compra::text,
      c.forma_pagamento,c.valor_total::text,c.status,c.created_at,
      (select count(*)::integer from public.estoque_compra_itens i where i.compra_id=c.id) quantidade_itens
    from public.estoque_compras c
    join public.contatos f on f.id=c.fornecedor_id and f.empresa_id=c.empresa_id
    where c.empresa_id=$1::uuid and ($2::uuid is null or c.id>$2::uuid)
    order by c.id limit 101`,[companyId,after??null])).rows;
   return {status:200,records:rows.slice(0,100),next:rows.length>100?rows[99].id:null};
  },
  async movementsList(db:Db,companyId:string,after?:string):Promise<ApiResult<StockMovement>>{
   if(after&&!erpUuid.test(after))return {status:400,error:"INVALID_CURSOR"};
   const rows=(await db.query<StockMovement>(`
    select m.id,m.empresa_id,m.produto_id,p.nome as produto_nome,m.origem,m.compra_id,
     m.quantidade_anterior,m.quantidade_posterior,m.variacao,m.motivo,m.registrado_em
    from soph_catalogo_privado.movimentacoes_estoque m
    join public.produtos p on p.id=m.produto_id and p.empresa_id=m.empresa_id
    where m.empresa_id=$1::uuid and ($2::uuid is null or m.id>$2::uuid)
    order by m.id limit 101`,[companyId,after??null])).rows;
   return {status:200,records:rows.slice(0,100),next:rows.length>100?rows[99].id:null};
  },
  async purchase(db:Db,companyId:string,input:unknown):Promise<ApiResult<PurchaseRecord>>{
   const data=parsePurchase(input);
   if(!data)return {status:400,error:"INVALID_PURCHASE"};
   const supplier=(await db.query<Supplier>(`
    select id,nome from public.contatos where id=$1::uuid and empresa_id=$2::uuid and tipo='fornecedor'`,
    [data.fornecedor_id,companyId])).rows[0];
   if(!supplier)return {status:422,error:"SUPPLIER_NOT_FOUND"};
   let totalCents=0;
   const locked:Array<PurchaseLine&{before:number;next:number;cost:string;name:string}>=[];
   for(const item of data.itens){
     // Lock products in a deterministic order to protect against concurrent sales and purchases.
     const prod=(await db.query<Product>(`
       select id,nome,quantidade,custo::text from public.produtos
       where id=$1::uuid and empresa_id=$2::uuid for update`,
       [item.produto_id,companyId])).rows[0];
     if(!prod||!numericInt(prod.quantidade,0,MAX_STOCK)
       ||prod.quantidade+item.quantidade>MAX_STOCK)return {status:422,error:"PRODUCT_INVALID_OR_STOCK_LIMIT"};
     const unit=moneyCents(item.valor_unitario);
     if(unit===null)return {status:400,error:"INVALID_PRICE"};
     const subtotal=unit*item.quantidade;
     if(!Number.isSafeInteger(subtotal)||!Number.isSafeInteger(totalCents+subtotal)
       ||totalCents+subtotal>1_000_000_000_00)return {status:422,error:"TOTAL_LIMIT"};
     totalCents+=subtotal;
     const beforeCost=prod.custo===null||Number(prod.custo)===0?0:Number(prod.custo);
     if(!Number.isFinite(beforeCost)||beforeCost<0)return {status:422,error:"INVALID_PRODUCT_COST"};
     const newCost=((beforeCost*prod.quantidade)+(unit/100*item.quantidade))/
       (prod.quantidade+item.quantidade);
     if(!Number.isFinite(newCost)||newCost>1_000_000_000)return {status:422,error:"INVALID_COST_TOTAL"};
     locked.push({...item,before:prod.quantidade,next:prod.quantidade+item.quantidade,
       cost:newCost.toFixed(2),name:prod.nome??"Produto"});
   }
   const order=(await db.query<PurchaseRecord>(`
     insert into public.estoque_compras
      (empresa_id,fornecedor_id,data_compra,forma_pagamento,valor_total,observacao,status)
     values($1::uuid,$2::uuid,$3::date,$4,$5::numeric,$6,'Paga')
     returning id,empresa_id,fornecedor_id,data_compra::text,forma_pagamento,
       valor_total::text,status,created_at`,
     [companyId,data.fornecedor_id,data.data_compra,data.forma_pagamento,centsString(totalCents),data.observacao||null]
   )).rows[0];
   if(!order)throw Error("PURCHASE_INSERT_FAILED");
   for(const item of locked){
     await db.query(`
       insert into public.estoque_compra_itens
         (empresa_id,compra_id,produto_id,quantidade,valor_unitario,valor_total_item)
       values($1::uuid,$2::uuid,$3::uuid,$4::integer,$5::numeric,$6::numeric)`,
       [companyId,order.id,item.produto_id,String(item.quantidade),item.valor_unitario,
         centsString((moneyCents(item.valor_unitario)??0)*item.quantidade)]);
     const changed=(await db.query<{id:string}>(`
       update public.produtos set quantidade=$1::integer,custo=$2::numeric
       where id=$3::uuid and empresa_id=$4::uuid and quantidade=$5::integer returning id`,
       [String(item.next),item.cost,item.produto_id,companyId,String(item.before)])).rows;
     if(changed.length!==1)throw Error("STOCK_CONCURRENT_UPDATE");
     await db.query(`
       insert into soph_catalogo_privado.movimentacoes_estoque
         (empresa_id,produto_id,origem,compra_id,quantidade_anterior,quantidade_posterior,
          variacao,motivo,issuer,usuario_id)
       values($1::uuid,$2::uuid,'compra',$3::uuid,$4::integer,$5::integer,$6::integer,
              $7,current_setting('soph.issuer',true),current_setting('soph.subject',true)::uuid)`,
       [companyId,item.produto_id,order.id,String(item.before),String(item.next),
        String(item.quantidade),"Compra de estoque com "+supplier.nome]);
   }
   await db.query(`
     insert into public.financeiro
       (empresa_id,type,descricao,value,date,category,status,fornecedor_id,compra_id)
     values($1::uuid,'despesa',$2,$3::numeric,$4,'Compra de Estoque','Pago',$5::uuid,$6::uuid)`,
     [companyId,"Compra de estoque — "+supplier.nome,centsString(totalCents),
       data.data_compra,data.fornecedor_id,order.id]);
   return {status:201,record:order};
  },
  async adjust(db:Db,companyId:string,input:unknown):Promise<ApiResult<StockMovement>>{
   const data=parseAdjustment(input);
   if(!data)return {status:400,error:"INVALID_ADJUSTMENT"};
   const prod=(await db.query<Product>(`
      select id,nome,quantidade,custo::text from public.produtos
      where id=$1::uuid and empresa_id=$2::uuid for update`,
      [data.produto_id,companyId])).rows[0];
   if(!prod)return {status:404,error:"PRODUCT_NOT_FOUND"};
   if(prod.quantidade!==data.quantidade_esperada)return {status:409,error:"STOCK_CHANGED_RELOAD"};
   const updated=(await db.query<{id:string}>(`
      update public.produtos set quantidade=$1::integer
      where id=$2::uuid and empresa_id=$3::uuid and quantidade=$4::integer returning id`,
      [String(data.quantidade_nova),data.produto_id,companyId,String(data.quantidade_esperada)])).rows;
   if(updated.length!==1)throw Error("STOCK_CONCURRENT_UPDATE");
   const movement=(await db.query<StockMovement>(`
      insert into soph_catalogo_privado.movimentacoes_estoque
        (empresa_id,produto_id,origem,compra_id,quantidade_anterior,quantidade_posterior,
         variacao,motivo,issuer,usuario_id)
      values($1::uuid,$2::uuid,'ajuste',null,$3::integer,$4::integer,$5::integer,
        $6,current_setting('soph.issuer',true),current_setting('soph.subject',true)::uuid)
      returning id,empresa_id,produto_id,origem,compra_id,quantidade_anterior,
        quantidade_posterior,variacao,motivo,registrado_em`,
      [companyId,data.produto_id,String(data.quantidade_esperada),String(data.quantidade_nova),
        String(data.quantidade_nova-data.quantidade_esperada),data.motivo])).rows[0];
   if(!movement)throw Error("AUDIT_INSERT_FAILED");
   return {status:201,record:{...movement,produto_nome:prod.nome??"Produto"}};
  },
 };
}
