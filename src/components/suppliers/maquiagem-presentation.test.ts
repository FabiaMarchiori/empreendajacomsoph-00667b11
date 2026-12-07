import { describe, expect, it } from "vitest";
import { createSupplierPresentations, getSupplierCategoryPresentation, distributeSupplierTones } from "./category-presentation";
import { maquiagemIllustrations } from "./maquiagem-assets";
const catalog = [{"id": 158, "nome_loja": "AFIFE"}, {"id": 154, "nome_loja": "ALL WIN IMPORTADORA"}, {"id": 143, "nome_loja": "AMILI MAKEUP"}, {"id": 469, "nome_loja": "AMILI MAKEUP"}, {"id": 147, "nome_loja": "BALCÃO DE NEGÓCIOS"}, {"id": 470, "nome_loja": "BLUE MOON"}, {"id": 150, "nome_loja": "BOBBI RARA"}, {"id": 345, "nome_loja": "BOBPINK"}, {"id": 153, "nome_loja": "BRUNA MAQUIAGEM"}, {"id": 149, "nome_loja": "BUSCA MAKE"}, {"id": 144, "nome_loja": "CASA DAS MAQUIAGENS"}, {"id": 155, "nome_loja": "CASANOVA"}, {"id": 142, "nome_loja": "CATTLEYA OFFICIAL"}, {"id": 151, "nome_loja": "CELIA & JUNIOR ACESSÓRIOS"}, {"id": 471, "nome_loja": "CENTURY STAR"}, {"id": 257, "nome_loja": "CRIAR BELLE MAKE"}, {"id": 148, "nome_loja": "FASHION MAKEUP"}, {"id": 163, "nome_loja": "FRAN MAKEUP COSMÉTICOS"}, {"id": 344, "nome_loja": "IGOR HUGO MAKEUP"}, {"id": 164, "nome_loja": "JM COSMÉTICOS"}, {"id": 252, "nome_loja": "LABRANCHE"}, {"id": 159, "nome_loja": "LANCEL MAQUIAGENS"}, {"id": 201, "nome_loja": "LEF MAQUIAGENS"}, {"id": 152, "nome_loja": "LOJA SEVEN COLORS"}, {"id": 161, "nome_loja": "LUA&NEVE COSMÉTICOS"}, {"id": 160, "nome_loja": "LUCK LAD"}, {"id": 472, "nome_loja": "PARIS MAKEUP"}, {"id": 157, "nome_loja": "PONTO DA MAQUIAGEM"}, {"id": 146, "nome_loja": "RÊVE MAKEUP"}, {"id": 473, "nome_loja": "ROSE BIJOUX E MAKE"}, {"id": 145, "nome_loja": "SARAH'S BEAUTY"}, {"id": 210, "nome_loja": "SUPER LINDA MAKEUP"}, {"id": 220, "nome_loja": "TOQUE DE PINK"}, {"id": 209, "nome_loja": "VICENTE MAKEUP"}, {"id": 474, "nome_loja": "VIP MAKEUP OFICIAL"}, {"id": 156, "nome_loja": "YASMIN E JUH MAKEUP"}];
describe("makeup share the approved premium cards", () => {
 it("covers the 36 real IDs with 19 distinct products and distant reuses", () => {
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations("maquiagem",catalog);
  expect(assigned.size).toBe(36);
  expect(maquiagemIllustrations).toHaveLength(19);
  const counts=new Map<string,number>();
  for(const p of assigned.values()){const key=p.illustration?.key??"";expect(key).not.toBe("");counts.set(key,(counts.get(key)??0)+1);}
  expect(counts.size).toBe(19);
  expect([...counts.values()].filter(n=>n===1)).toHaveLength(2);
  expect([...counts.values()].filter(n=>n===2)).toHaveLength(17);
  expect(createSupplierPresentations("maquiagem",[...catalog].reverse())).toEqual(assigned);
  expect(catalog).toEqual(original);
  const ordered=[...catalog].sort((a,b)=>a.nome_loja.localeCompare(b.nome_loja,"pt-BR",{numeric:true})||a.id-b.id);
  for(let i=0;i<ordered.length;i++) for(const gap of [1,2,3])if(i>=gap){
   expect(assigned.get(ordered[i].id)?.illustration?.key).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.key);
   expect(assigned.get(ordered[i].id)?.illustration?.family).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.family);
  }
 });
 it("keeps the accessories reference, both real duplicate IDs and supplied Hero", () => {
  const assigned=createSupplierPresentations("maquiagem",catalog);
  expect(assigned.get(151)?.illustration?.kind).toMatch(/brush-kit|sponge/);
  expect(assigned.get(143)).not.toEqual(assigned.get(469));
  const config=getSupplierCategoryPresentation("maquiagem");
  expect(config.title).toBe("Maquiagem");
  expect(config.hero).toContain("maquiagem-hero-premium.webp");
  expect(config.heroSize).toEqual([2172, 724]);
  expect(config.preloadHero).toBe(true);
  expect(config.productFit).toEqual(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").productFit);
 });
 it("keeps approved neighboring color separation in one, two and three columns", () => {
  const families=[...distributeSupplierTones(catalog).values()].map(t=>t==="magenta"||t==="coral"?"pink":t);
  for(let i=0;i<families.length;i++)for(const gap of [1,2,3])if(i>=gap)expect(families[i]).not.toBe(families[i-gap]);
 });
});
