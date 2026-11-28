import { describe, expect, it } from "vitest";
import { loadDashboard, monthSequence, validDashboardMonth } from "./erp-dashboard";
import type { ErpCatalogScope } from "./erp-catalog-data";

const company="a1b2c3d4-e5f6-7890-abcd-ef1234567890";
describe("tenant-scoped dashboard",()=>{
  it("rejects invalid months without touching database",async()=>{
    const db={query:async()=>{throw Error("QUERY_NOT_ALLOWED")}} as unknown as ErpCatalogScope;
    expect(validDashboardMonth("2026-13")).toBe(false);
    expect(validDashboardMonth("2026-11")).toBe(true);
    expect((await loadDashboard(db,company,"2026-13")).status).toBe(400);
    expect(monthSequence("2026-01",3)).toEqual(["2025-11","2025-12","2026-01"]);
  });
  it("computes revenue, expenses, categories, and six-month graph only from scoped queries",async()=>{
    const sql:Array<{text:string;params:readonly(string|null)[]}>= [];
    const db={query:async(text:string,params:readonly(string|null)[])=>{
      sql.push({text,params});
      if(text.includes("sales_count"))return {rows:[{sales_count:"3",revenue:"54.00",items_sold:"3"}]};
      if(text.includes("overdue_count"))return {rows:[{income:"30.00",expense:"5.00",receivable:"12.00",payable:"7.00",overdue_count:"1",overdue_value:"12.00",upcoming_count:"0",upcoming_value:"0"}]};
      if(text.includes("substring(date"))return {rows:[{month:"2026-11",type:"receita",value:"30.00"},{month:"2026-11",type:"despesa",value:"5.00"}]};
      if(text.includes("join public.vendas"))return {rows:[{label:"Papelaria",value:"54.00"}]};
      if(text.includes("greatest(coalesce"))return {rows:[{id:"11111111-1111-1111-1111-111111111111",name:"Kit",sku:"KIT",stock:2,minimum:5}]};
      throw Error("UNEXPECTED_QUERY");
    }} as ErpCatalogScope;
    const result=await loadDashboard(db,company,"2026-11");
    expect(result.status).toBe(200);
    expect(result.dashboard).toMatchObject({
      salesCount:3,revenue:54,itemsSold:3,ticketAverage:18,
      expenses:5,result:49,receivable:12,payable:7,
      categories:[{label:"Papelaria",value:54}],
      receivables:{overdue:{count:1,value:12}},
    });
    expect(result.dashboard?.months).toHaveLength(6);
    expect(result.dashboard?.months.at(-1)).toMatchObject({month:"2026-11",income:30,expense:5});
    expect(sql).toHaveLength(5);
    for(const q of sql){
      expect(q.params[0]).toBe(company);
      expect(q.text).toContain("empresa_id");
      expect(q.text).not.toMatch(/select\s+\*/i);
    }
  });
});
