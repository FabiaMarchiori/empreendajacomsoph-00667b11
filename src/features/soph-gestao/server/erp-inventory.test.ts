import { describe, expect, it } from "vitest";
import { createInventoryBackend } from "./erp-inventory";
import type { ErpCatalogScope } from "./erp-catalog-data";

const company="a1b2c3d4-e5f6-7890-abcd-ef1234567890";
const supplier="11111111-1111-1111-1111-111111111111";
const product="22222222-2222-2222-2222-222222222222";
const purchase="33333333-3333-3333-3333-333333333333";
const purchaseInput={
 fornecedor_id:supplier,data_compra:"2026-11-28",forma_pagamento:"Pix",observacao:"Nota de teste",
 itens:[{produto_id:product,quantidade:2,valor_unitario:"12.50"}],
};
type Call={sql:string;values:readonly (string|null)[]};
function stub(resolve:(sql:string,values:readonly (string|null)[])=>unknown){
 const calls:Call[]=[];
 const db={query:async(sql:string,values:readonly(string|null)[])=>{
   calls.push({sql,values});return {rows:resolve(sql,values)};
 }} as ErpCatalogScope;
 return {calls,db};
}
describe("Compras e ajuste de estoque — invariantes de segurança",()=>{
 it("não escreve se itens repetidos ou dados inválidos",async()=>{
   const {db,calls}=stub(()=>{throw Error("QUERY_NOT_EXPECTED")});
   const result=await createInventoryBackend().purchase(db,company,{
      ...purchaseInput,itens:[...purchaseInput.itens,...purchaseInput.itens],
   });
   expect(result.status).toBe(400);
   expect(calls).toEqual([]);
 });
 it("rejeita fornecedor de outra empresa antes de inserir",async()=>{
   const {db,calls}=stub(()=>[]);
   const result=await createInventoryBackend().purchase(db,company,purchaseInput);
   expect(result.status).toBe(422);
   expect(calls).toHaveLength(1);
   expect(calls[0].values).toEqual([supplier,company]);
   expect(calls[0].sql).toContain("tipo='fornecedor'");
 });
 it("rejeita produto de outra empresa e usa bloqueio FOR UPDATE",async()=>{
   const {db,calls}=stub(sql=>sql.includes("select id,nome from public.contatos")?
     [{id:supplier,nome:"Fornecedor"}]:[]);
   const result=await createInventoryBackend().purchase(db,company,purchaseInput);
   expect(result.status).toBe(422);
   expect(calls).toHaveLength(2);
   expect(calls[1].values).toEqual([product,company]);
   expect(calls[1].sql).toContain("for update");
 });
 it("compra altera estoque, custo médio, auditoria e financeiro na mesma operação",async()=>{
   const {db,calls}=stub(sql=>{
     if(sql.includes("select id,nome from public.contatos")) return [{id:supplier,nome:"Fornecedor de Teste"}];
     if(sql.includes("for update")) return [{id:product,nome:"Kit",quantidade:3,custo:"10.00"}];
     if(sql.includes("insert into public.estoque_compras"))return [{
       id:purchase,empresa_id:company,fornecedor_id:supplier,data_compra:"2026-11-28",
       forma_pagamento:"Pix",valor_total:"25.00",status:"Paga",created_at:"2026-11-28T12:00:00Z",
     }];
     if(sql.includes("update public.produtos"))return [{id:product}];
     return [];
   });
   const result=await createInventoryBackend().purchase(db,company,purchaseInput);
   expect(result.status).toBe(201);
   const update=calls.find(c=>c.sql.includes("update public.produtos"));
   expect(update?.values).toEqual(["5","11.00",product,company,"3"]);
   const purchaseInsert=calls.find(c=>c.sql.includes("insert into public.estoque_compras"));
   expect(purchaseInsert?.values[4]).toBe("25.00");
   const finance=calls.find(c=>c.sql.includes("insert into public.financeiro"));
   expect(finance?.values).toContain(purchase);
   expect(finance?.values).toContain("25.00");
   const audit=calls.find(c=>c.sql.includes("insert into soph_catalogo_privado.movimentacoes_estoque"));
   expect(audit?.values.slice(0,6)).toEqual([company,product,purchase,"3","5","2"]);
   expect(audit?.sql).toContain("current_setting('soph.subject',true)");
 });
 it("falha em estoque divergente antes de aplicar mudança",async()=>{
   const {db,calls}=stub(sql=>sql.includes("for update")?
     [{id:product,nome:"Produto",quantidade:8,custo:"5.00"}]:[]);
   const result=await createInventoryBackend().adjust(db,company,{
      produto_id:product,quantidade_esperada:9,quantidade_nova:10,motivo:"Conferência física",
   });
   expect(result).toMatchObject({status:409,error:"STOCK_CHANGED_RELOAD"});
   expect(calls).toHaveLength(1);
   expect(calls[0].values).toEqual([product,company]);
 });
 it("ajuste exige motivo, registra identidade verificada e não permite saldo negativo",async()=>{
   const {db,calls}=stub(sql=>{
     if(sql.includes("for update"))return [{id:product,nome:"Produto",quantidade:2,custo:"5.00"}];
     if(sql.includes("update public.produtos"))return [{id:product}];
     if(sql.includes("insert into soph_catalogo_privado.movimentacoes_estoque"))return [{
        id:purchase,empresa_id:company,produto_id:product,origem:"ajuste",compra_id:null,
        quantidade_anterior:2,quantidade_posterior:1,variacao:-1,motivo:"Conferência física",
        registrado_em:"2026-11-28T12:00:00Z",
     }];
     return [];
   });
   const bad=await createInventoryBackend().adjust(db,company,{
     produto_id:product,quantidade_esperada:2,quantidade_nova:-1,motivo:"Conferência física",
   });
   expect(bad.status).toBe(400);
   expect(calls).toHaveLength(0);
   const result=await createInventoryBackend().adjust(db,company,{
     produto_id:product,quantidade_esperada:2,quantidade_nova:1,motivo:"Conferência física",
   });
   expect(result.status).toBe(201);
   expect(calls.find(c=>c.sql.includes("update public.produtos"))?.values).toEqual(["1",product,company,"2"]);
   const audit=calls.find(c=>c.sql.includes("insert into soph_catalogo_privado.movimentacoes_estoque"));
   expect(audit?.values).toEqual([company,product,"2","1","-1","Conferência física"]);
   expect(audit?.sql).toContain("current_setting('soph.issuer',true)");
 });
});
