import { describe, expect, it } from "vitest";
import { createSupplierPresentations, getSupplierCategoryPresentation, distributeSupplierTones } from "./category-presentation";
import { unhasIllustrations } from "./unhas-assets";
const catalog = [{"id": 307, "nome_loja": "CHARME 25 SP"}, {"id": 281, "nome_loja": "DAFU"}, {"id": 489, "nome_loja": "DHY UNHAS"}, {"id": 490, "nome_loja": "DOM DOCA ESMALTERIA"}, {"id": 166, "nome_loja": "LOJA X&D"}, {"id": 492, "nome_loja": "LOJA X&D"}, {"id": 215, "nome_loja": "MIMI LALA"}, {"id": 243, "nome_loja": "NITESCOBELEZA"}, {"id": 491, "nome_loja": "OUTLET UNHAS E CÍLIOS"}, {"id": 162, "nome_loja": "QIU BIJOUX"}, {"id": 282, "nome_loja": "TOP WORLD"}];
describe("nails and lashes share the approved premium cards", () => {
 it("covers the 11 real IDs with ten diverse products and one maximally separated reuse", () => {
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations("unhas-e-cilios",catalog);
  expect(assigned.size).toBe(11);
  expect(unhasIllustrations).toHaveLength(10);
  const counts=new Map<string,number>();
  for(const p of assigned.values()){const key=p.illustration?.key??"";expect(key).not.toBe("");counts.set(key,(counts.get(key)??0)+1);}
  expect(counts.size).toBe(10);
  expect([...counts.values()].filter(n=>n===1)).toHaveLength(9);
  expect([...counts.values()].filter(n=>n===2)).toHaveLength(1);
  expect(createSupplierPresentations("unhas-e-cilios",[...catalog].reverse())).toEqual(assigned);
  expect(catalog).toEqual(original);
  const ordered=[...catalog].sort((a,b)=>a.nome_loja.localeCompare(b.nome_loja,"pt-BR",{numeric:true})||a.id-b.id);
  for(let i=0;i<ordered.length;i++) for(const gap of [1,2,3])if(i>=gap){
   expect(assigned.get(ordered[i].id)?.illustration?.key).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.key);
   expect(assigned.get(ordered[i].id)?.illustration?.family).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.family);
  }
 });
 it("keeps commercial references, duplicate IDs and the supplied Hero", () => {
  const assigned=createSupplierPresentations("unhas-e-cilios",catalog);
  expect(assigned.get(490)?.illustration?.kind).toBe("nail-polish");
  expect(assigned.get(215)?.illustration?.kind).toBe("lash-tweezer");
  expect(assigned.get(307)?.illustration?.key).toBe(assigned.get(282)?.illustration?.key);
  expect(assigned.get(166)).not.toEqual(assigned.get(492));
  expect([...assigned.values()].filter(p=>p.illustration?.kind==="press-on-nails")).toHaveLength(3);
  const config=getSupplierCategoryPresentation("unhas-e-cilios");
  expect(config.title).toBe("Unhas e Cílios");
  expect(config.hero).toContain("unhas-hero-premium.webp");
  expect(config.heroSize).toEqual([1774, 887]);
  expect(config.preloadHero).toBe(true);
  expect(config.productFit).toEqual(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").productFit);
 });
 it("keeps approved neighboring color separation in one, two and three columns", () => {
  const families=[...distributeSupplierTones(catalog).values()].map(t=>t==="magenta"||t==="coral"?"pink":t);
  for(let i=0;i<families.length;i++)for(const gap of [1,2,3])if(i>=gap)expect(families[i]).not.toBe(families[i-gap]);
 });
});
