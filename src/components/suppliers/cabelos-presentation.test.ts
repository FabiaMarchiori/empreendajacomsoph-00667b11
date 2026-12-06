import { describe, expect, it } from "vitest";
import { createSupplierPresentations, getSupplierCategoryPresentation, distributeSupplierTones } from "./category-presentation";
import { cabelosIllustrations } from "./cabelos-assets";
const catalog = [{"id": 208, "nome_loja": "CASANOVA"}, {"id": 476, "nome_loja": "CHARME HAIR"}, {"id": 477, "nome_loja": "𝐋𝐈𝐋𝐈 𝐇𝐀𝐈𝐑 𝐂𝐀𝐁𝐄𝐋𝐎𝐒"}, {"id": 478, "nome_loja": "LINDA HAIR SÉ"}, {"id": 256, "nome_loja": "LIQUIDA LACES BRASIL OFICIAL"}, {"id": 479, "nome_loja": "MUSA HAIR"}, {"id": 480, "nome_loja": "SOL HAIR"}, {"id": 261, "nome_loja": "YELLOW HAIR L LOJA DE CABELOS"}];
describe("wigs share the approved premium cards", () => {
 it("covers the eight real IDs with seven clean products and one maximally separated reuse", () => {
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations("perucas-e-cabelos",catalog);
  expect(assigned.size).toBe(8);
  expect(cabelosIllustrations).toHaveLength(7);
  const counts=new Map<string,number>();
  for(const p of assigned.values()){const key=p.illustration?.key??"";expect(key).not.toBe("");counts.set(key,(counts.get(key)??0)+1);}
  expect(counts.size).toBe(7);
  expect([...counts.values()].filter(n=>n===1)).toHaveLength(6);
  expect([...counts.values()].filter(n=>n===2)).toHaveLength(1);
  expect(createSupplierPresentations("perucas-e-cabelos",[...catalog].reverse())).toEqual(assigned);
  expect(catalog).toEqual(original);
  const ordered=[...catalog].sort((a,b)=>a.nome_loja.localeCompare(b.nome_loja,"pt-BR",{numeric:true})||a.id-b.id);
  for(let i=0;i<ordered.length;i++) for(const gap of [1,2,3])if(i>=gap){
   expect(assigned.get(ordered[i].id)?.illustration?.key).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.key);
   expect(assigned.get(ordered[i].id)?.illustration?.family).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.family);
  }
 });
 it("keeps the lace reference, permitted hair-only artwork and supplied Hero", () => {
  const assigned=createSupplierPresentations("perucas-e-cabelos",catalog);
  expect(assigned.get(256)?.illustration?.kind).toBe("lace-wig");
  expect(assigned.get(208)?.illustration?.key).toBe(assigned.get(261)?.illustration?.key);
  expect([...assigned.values()].some(p=>/cosmetic|oil|shampoo|cream|straightener/.test(p.illustration?.kind??""))).toBe(false);
  const config=getSupplierCategoryPresentation("perucas-e-cabelos");
  expect(config.title).toBe("Perucas e Cabelos");
  expect(config.hero).toContain("cabelos-hero-premium.webp");
  expect(config.heroSize).toEqual([1672, 941]);
  expect(config.preloadHero).toBe(true);
  expect(config.productFit).toEqual(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").productFit);
 });
 it("keeps approved neighboring color separation in one, two and three columns", () => {
  const families=[...distributeSupplierTones(catalog).values()].map(t=>t==="magenta"||t==="coral"?"pink":t);
  for(let i=0;i<families.length;i++)for(const gap of [1,2,3])if(i>=gap)expect(families[i]).not.toBe(families[i-gap]);
 });
});
