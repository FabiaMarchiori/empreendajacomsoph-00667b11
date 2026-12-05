import { describe, expect, it } from "vitest";
import { createSupplierPresentations, getSupplierCategoryPresentation, distributeSupplierTones } from "./category-presentation";
import { gamesIllustrations } from "./games-assets";
const catalog = [{"id": 230, "nome_loja": "ALTÂNTICO ELETRÔNICO"}, {"id": 171, "nome_loja": "ATACADO 25"}, {"id": 272, "nome_loja": "ÁTOMO"}, {"id": 212, "nome_loja": "COCO MIX"}, {"id": 358, "nome_loja": "DAFU"}, {"id": 274, "nome_loja": "DAHORA RELOGIOS"}, {"id": 87, "nome_loja": "DISTRIBUIDORA UNI ATACADO"}, {"id": 86, "nome_loja": "DISTRIBUIDORA XNAMAI"}, {"id": 296, "nome_loja": "ECOODA OFFICIAL"}, {"id": 276, "nome_loja": "ESFERIUM"}, {"id": 325, "nome_loja": "FLY ATACADISTA"}, {"id": 233, "nome_loja": "INOVA"}, {"id": 245, "nome_loja": "LASER TECH"}, {"id": 248, "nome_loja": "LC DISTRIBUIDORA OFICIAL"}, {"id": 249, "nome_loja": "LC DISTRIBUIDORA OFICIAL"}, {"id": 312, "nome_loja": "MUNDO DAS NOVIDADES"}, {"id": 327, "nome_loja": "MX ELETRÔNICOS"}, {"id": 352, "nome_loja": "NOVA CANAÃ"}, {"id": 260, "nome_loja": "PAULISTA INFO"}, {"id": 342, "nome_loja": "PEINING"}, {"id": 353, "nome_loja": "PEINING_BRAS"}, {"id": 310, "nome_loja": "POWER BOX"}, {"id": 213, "nome_loja": "QUIKI GAMES"}, {"id": 354, "nome_loja": "QUIKI IMPORTADOS"}, {"id": 356, "nome_loja": "QUIKI IMPORTADOS"}, {"id": 311, "nome_loja": "SUNCHAN ATACADO OFICIAL"}, {"id": 324, "nome_loja": "WEST SHOP CELULARES"}, {"id": 457, "nome_loja": "BEIRUT CAPAS"}, {"id": 461, "nome_loja": "KHOSTAR IMPORTADORA"}, {"id": 458, "nome_loja": "MARESIAS CAPAS"}, {"id": 465, "nome_loja": "SKK RELÓGIOS"}, {"id": 468, "nome_loja": "ZOEMEX IMPORTADORA"}];
describe("games and electronics reuse the approved premium presentation", () => {
 it("covers all 32 real IDs with 20 usable supplied products and twelve distant reuses", () => {
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations("games-e-eletronicos",catalog);
  expect(assigned.size).toBe(32);
  expect(gamesIllustrations).toHaveLength(20);
  const counts=new Map<string,number>();
  for(const p of assigned.values()) {const key=p.illustration?.key ?? "";expect(key).not.toBe("");counts.set(key,(counts.get(key)??0)+1);}
  expect(counts.size).toBe(20);
  expect([...counts.values()].filter(n=>n===1)).toHaveLength(8);
  expect([...counts.values()].filter(n=>n===2)).toHaveLength(12);
  expect(createSupplierPresentations("games-e-eletronicos",[...catalog].reverse())).toEqual(assigned);
  expect(catalog).toEqual(original);
  const ordered=[...catalog].sort((a,b)=>a.nome_loja.localeCompare(b.nome_loja,"pt-BR",{numeric:true})||a.id-b.id);
  for(let i=0;i<ordered.length;i++) for(const gap of [1,2,3])if(i>=gap){
   expect(assigned.get(ordered[i].id)?.illustration?.key).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.key);
   expect(assigned.get(ordered[i].id)?.illustration?.family).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.family);
  }
 });
 it("keeps known watch/phone/game references and all existing duplicate rows intact", () => {
  const assigned=createSupplierPresentations("games-e-eletronicos",catalog);
  for(const id of [274,465])expect(assigned.get(id)?.illustration?.kind).toBe("watch");
  expect(assigned.get(324)?.illustration?.kind).toBe("phone");
  expect(assigned.get(260)?.illustration?.kind).toBe("keyboard");
  expect(assigned.get(213)?.illustration?.kind).toBe("console");
  for(const [a,b] of [[248,249],[354,356]]) {expect(assigned.has(a)&&assigned.has(b)).toBe(true);expect(assigned.get(a)?.illustration?.key).not.toBe(assigned.get(b)?.illustration?.key);}
  expect(gamesIllustrations.some(i=>i.key==="prancha-rose")).toBe(false);
 });
 it("preserves the complete Hero, existing fit and neighboring color separation", () => {
  const config=getSupplierCategoryPresentation("games-e-eletronicos");
  expect(config.title).toBe("Games e Eletrônicos");
  expect(config.heroSize).toEqual([1672,941]);
  expect(config.hero).toContain("games-hero-premium");
  expect(config.productFit).toEqual(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").productFit);
  const families=[...distributeSupplierTones(catalog).values()].map(t=>t==="magenta"||t==="coral"?"pink":t);
  for(let i=0;i<families.length;i++)for(const gap of [1,2,3])if(i>=gap)expect(families[i]).not.toBe(families[i-gap]);
  for(const oldAlias of ["games-e-acessorios","eletronicos"])expect(getSupplierCategoryPresentation(oldAlias)).toBeUndefined();
 });
});
