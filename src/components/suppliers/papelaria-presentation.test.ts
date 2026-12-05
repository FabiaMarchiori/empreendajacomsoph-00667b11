import { describe, expect, it } from "vitest";
import { createSupplierPresentations, getSupplierCategoryPresentation, distributeSupplierTones } from "./category-presentation";
import { papelariaIllustrations } from "./papelaria-assets";
const catalog = [{"id": 309, "nome_loja": "ABU BRASIL"}, {"id": 3, "nome_loja": "ACE LONA"}, {"id": 9, "nome_loja": "ATACADO JANDAIA"}, {"id": 21, "nome_loja": "ATEF DISTRIBUIDORA"}, {"id": 4, "nome_loja": "BIG NUNES"}, {"id": 23, "nome_loja": "BRASWU"}, {"id": 13, "nome_loja": "C&B BIJOUX OFICIAL"}, {"id": 11, "nome_loja": "CASA NOBRE"}, {"id": 15, "nome_loja": "CASANOVA"}, {"id": 25, "nome_loja": "CHARME 25 SP"}, {"id": 28, "nome_loja": "CULTURAMA EDITORA"}, {"id": 6, "nome_loja": "CXCY PAPELARIA"}, {"id": 27, "nome_loja": "DAC BRASIL"}, {"id": 1, "nome_loja": "DAFU"}, {"id": 2, "nome_loja": "DANI PAPELARIA"}, {"id": 315, "nome_loja": "DU CARECA PETIT"}, {"id": 225, "nome_loja": "E MI ACESSÓRIOS"}, {"id": 17, "nome_loja": "ECOODA OFFICIAL"}, {"id": 14, "nome_loja": "HE PRESENTES"}, {"id": 19, "nome_loja": "HLL BIJOUX OFICIAL"}, {"id": 18, "nome_loja": "IAMO"}, {"id": 10, "nome_loja": "ISSAM DISTRIBUIDORA"}, {"id": 26, "nome_loja": "JQ SHOP BRASIL"}, {"id": 22, "nome_loja": "JTK"}, {"id": 5, "nome_loja": "LUALU COMÉRCIO"}, {"id": 20, "nome_loja": "NIPO CENTER ATACADISTA"}, {"id": 24, "nome_loja": "PAULO ARTIGOS&PRESENTES"}, {"id": 7, "nome_loja": "TOP WORLD"}, {"id": 16, "nome_loja": "VPA ATACADISTA"}];
describe("stationery shares the approved premium cards", () => {
 it("covers the 29 real IDs with 16 distinct products and distant reuses", () => {
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations("papelaria-fofa",catalog);
  expect(assigned.size).toBe(29);
  expect(papelariaIllustrations).toHaveLength(16);
  const counts=new Map<string,number>();
  for(const p of assigned.values()){const key=p.illustration?.key??"";expect(key).not.toBe("");counts.set(key,(counts.get(key)??0)+1);}
  expect(counts.size).toBe(16);
  expect([...counts.values()].filter(n=>n===1)).toHaveLength(3);
  expect([...counts.values()].filter(n=>n===2)).toHaveLength(13);
  expect(createSupplierPresentations("papelaria-fofa",[...catalog].reverse())).toEqual(assigned);
  expect(catalog).toEqual(original);
  const ordered=[...catalog].sort((a,b)=>a.nome_loja.localeCompare(b.nome_loja,"pt-BR",{numeric:true})||a.id-b.id);
  for(let i=0;i<ordered.length;i++) for(const gap of [1,2,3])if(i>=gap){
   expect(assigned.get(ordered[i].id)?.illustration?.key).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.key);
   expect(assigned.get(ordered[i].id)?.illustration?.family).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.family);
  }
 });
 it("keeps documented notebook/office references and the supplied Hero", () => {
  const assigned=createSupplierPresentations("papelaria-fofa",catalog);
  expect(assigned.get(27)?.illustration?.kind).toBe("disc-notebook");
  expect(assigned.get(28)?.illustration?.kind).toMatch(/notebook/);
  expect(assigned.get(26)?.illustration?.kind).toBe("desk-bin");
  const config=getSupplierCategoryPresentation("papelaria-fofa");
  expect(config.title).toBe("Papelaria Fofa");
  expect(config.hero).toContain("papelaria-hero-premium.webp");
  expect(config.heroSize).toEqual([2172, 724]);
  expect(config.preloadHero).toBe(true);
  expect(config.productFit).toEqual(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").productFit);
 });
 it("keeps approved neighboring color separation in one, two and three columns", () => {
  const families=[...distributeSupplierTones(catalog).values()].map(t=>t==="magenta"||t==="coral"?"pink":t);
  for(let i=0;i<families.length;i++)for(const gap of [1,2,3])if(i>=gap)expect(families[i]).not.toBe(families[i-gap]);
 });
});
