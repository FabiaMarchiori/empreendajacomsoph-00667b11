import { describe, expect, it } from "vitest";
import { createSupplierPresentations, getSupplierCategoryPresentation, distributeSupplierTones } from "./category-presentation";
import { garrafasIllustrations } from "./garrafas-assets";
const catalog = [{"id": 29, "nome_loja": "ABU BRASIL"}, {"id": 305, "nome_loja": "BRASWU"}, {"id": 289, "nome_loja": "CASA NOBRE"}, {"id": 291, "nome_loja": "CASANOVA"}, {"id": 279, "nome_loja": "DAFU"}, {"id": 273, "nome_loja": "DAHORA RELOGIOS"}, {"id": 313, "nome_loja": "DU CARECA"}, {"id": 227, "nome_loja": "E MI ACESSÓRIOS"}, {"id": 277, "nome_loja": "ESFERIUM"}, {"id": 285, "nome_loja": "ISSAM DISTRIBUIDORA"}, {"id": 31, "nome_loja": "KAKA ACESSÓRIOS E GARRAFAS"}, {"id": 247, "nome_loja": "LASER TECH"}, {"id": 33, "nome_loja": "MUNDO DAS NOVIDADES"}, {"id": 299, "nome_loja": "NIPO CENTER ATACADISTA"}, {"id": 30, "nome_loja": "POWER BOX"}, {"id": 319, "nome_loja": "RIZZO EMBALAGENS E FESTAS"}, {"id": 32, "nome_loja": "SUNCHAN ATACADO OFICIAL"}, {"id": 238, "nome_loja": "TABATA ATACADO (JUSTIN CHEN)"}, {"id": 295, "nome_loja": "VPA ATACADISTA"}];
describe("bottles and lunchboxes share the approved premium cards", () => {
 it("covers the 19 real IDs with 15 clean products and only four distant reuses", () => {
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations("garrafas-e-marmitas",catalog);
  expect(assigned.size).toBe(19);
  expect(garrafasIllustrations).toHaveLength(15);
  const counts=new Map<string,number>();
  for(const p of assigned.values()){const key=p.illustration?.key??"";expect(key).not.toBe("");counts.set(key,(counts.get(key)??0)+1);}
  expect(counts.size).toBe(15);
  expect([...counts.values()].filter(n=>n===1)).toHaveLength(11);
  expect([...counts.values()].filter(n=>n===2)).toHaveLength(4);
  expect(createSupplierPresentations("garrafas-e-marmitas",[...catalog].reverse())).toEqual(assigned);
  expect(catalog).toEqual(original);
  const ordered=[...catalog].sort((a,b)=>a.nome_loja.localeCompare(b.nome_loja,"pt-BR",{numeric:true})||a.id-b.id);
  for(let i=0;i<ordered.length;i++) for(const gap of [1,2,3])if(i>=gap){
   expect(assigned.get(ordered[i].id)?.illustration?.key).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.key);
   expect(assigned.get(ordered[i].id)?.illustration?.family).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.family);
  }
 });
 it("keeps drinkware references and separates unicorn/submarine models with the supplied independent Hero", () => {
  const assigned=createSupplierPresentations("garrafas-e-marmitas",catalog);
  expect(assigned.get(31)?.illustration?.kind).toBe("cup");
  expect(assigned.get(33)?.illustration?.kind).toBe("cup");
  expect([...assigned.values()].filter(p=>p.illustration?.family==="submarine")).toHaveLength(2);
  expect([...assigned.values()].filter(p=>p.illustration?.family==="unicorn")).toHaveLength(4);
  const config=getSupplierCategoryPresentation("garrafas-e-marmitas");
  expect(config.title).toBe("Garrafas e Marmitas");
  expect(config.hero).toContain("garrafas-hero-premium.webp");
  expect(config.heroSize).toEqual([2172, 724]);
  expect(config.preloadHero).toBe(true);
  expect(config.productFit).toEqual(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").productFit);
 });
 it("keeps approved neighboring color separation in one, two and three columns", () => {
  const families=[...distributeSupplierTones(catalog).values()].map(t=>t==="magenta"||t==="coral"?"pink":t);
  for(let i=0;i<families.length;i++)for(const gap of [1,2,3])if(i>=gap)expect(families[i]).not.toBe(families[i-gap]);
 });
});
