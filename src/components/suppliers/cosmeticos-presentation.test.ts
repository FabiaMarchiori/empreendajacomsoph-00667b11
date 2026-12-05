import { describe, expect, it } from "vitest";
import { createSupplierPresentations, getSupplierCategoryPresentation, distributeSupplierTones } from "./category-presentation";
import { cosmeticosApprovedArtwork } from "./cosmeticos-assets";
const catalog = [{"id": 240, "nome_loja": "ABU DHABI"}, {"id": 270, "nome_loja": "ALNASSIM PERFUMES"}, {"id": 231, "nome_loja": "ALTÂNTICO ELETRÔNICO"}, {"id": 455, "nome_loja": "APPLE BRAND - MAZEN"}, {"id": 350, "nome_loja": "BLY IMPORTACAO"}, {"id": 448, "nome_loja": "DOLCE LUNA PERFUMES"}, {"id": 449, "nome_loja": "DUBAI STORES"}, {"id": 269, "nome_loja": "EMIRATES STORE"}, {"id": 357, "nome_loja": "FELAGGIL DISTRIBUIDORA"}, {"id": 334, "nome_loja": "FLORISA"}, {"id": 336, "nome_loja": "GOLD LUXOR"}, {"id": 170, "nome_loja": "GRASSE PERFUMARIA"}, {"id": 450, "nome_loja": "INTERCONTINENTAL PERFUMES"}, {"id": 167, "nome_loja": "LAPATTY COSMÉTICOS"}, {"id": 275, "nome_loja": "LINDA DE BONITA COSMÉTICOS"}, {"id": 335, "nome_loja": "MAREVIAN"}, {"id": 168, "nome_loja": "MARIETA PERFUMES E COSMÉTICOS"}, {"id": 268, "nome_loja": "MIMIMEY PERFUMARIA ÁRABES"}, {"id": 244, "nome_loja": "PERFUMARIA ZEINAB"}, {"id": 355, "nome_loja": "QUIKI IMPORTADOS"}, {"id": 278, "nome_loja": "SHINE'S COSMÉTICOS"}, {"id": 236, "nome_loja": "TABATA ATACADO (JUSTIN CHEN)"}, {"id": 262, "nome_loja": "UNGLE"}, {"id": 451, "nome_loja": "VIA ITÁLIA"}, {"id": 452, "nome_loja": "WCV IMPORTS"}, {"id": 169, "nome_loja": "YE PERFUMARIA OFICIAL"}, {"id": 322, "nome_loja": "YX ACESSORIOS"}, {"id": 234, "nome_loja": "ZABAY"}, {"id": 250, "nome_loja": "ZYNEX"}];
describe("cosmetics presentation with real supplier associations", () => {
 it("covers all 29 real suppliers without changing their records or ordering-dependent images", () => {
  const original = structuredClone(catalog);
  const assigned = createSupplierPresentations("cosmeticos-e-perfumes", catalog);
  expect(assigned.size).toBe(29);
  for (const s of catalog) expect(assigned.get(s.id)?.illustration?.key).toBe(cosmeticosApprovedArtwork[s.id]);
  expect(catalog).toEqual(original);
  expect(createSupplierPresentations("cosmeticos-e-perfumes", [...catalog].reverse())).toEqual(assigned);
  expect(new Set([...assigned.values()].map(p => p.illustration?.key)).size).toBe(25);
 });
 it("uses all 25 products with only four distant reuses across the 29 cards", () => {
  const assigned = createSupplierPresentations("cosmeticos-e-perfumes", catalog);
  const counts = new Map<string,number>();
  for (const p of assigned.values()) {
   const key = p.illustration?.key ?? "";
   counts.set(key,(counts.get(key) ?? 0)+1);
  }
  expect(counts.size).toBe(25);
  expect([...counts.values()].filter(n => n === 1)).toHaveLength(21);
  expect([...counts.values()].filter(n => n === 2)).toHaveLength(4);
  const ordered = [...catalog].sort((a,b) => a.nome_loja.localeCompare(b.nome_loja,"pt-BR",{numeric:true}));
  for (let i=0;i<ordered.length;i++) for (const gap of [1,2,3]) if(i>=gap)
   expect(assigned.get(ordered[i].id)?.illustration?.key).not.toBe(assigned.get(ordered[i-gap].id)?.illustration?.key);
 });
 it("uses the complete supplied Hero and keeps adjacent color families separated in 1/2/3 columns", () => {
  const config = getSupplierCategoryPresentation("cosmeticos-e-perfumes");
  expect(config.title).toBe("Cosméticos");
  expect(config.hero).toContain("cosmeticos-hero-premium");
  expect(config.heroSize).toEqual([2172,724]);
  const family = (tone: string) => tone === "magenta" || tone === "coral" ? "pink" : tone;
  const tones = [...distributeSupplierTones(catalog).values()].map(family);
  for(let i=0;i<tones.length;i++) for(const gap of [1,2,3]) if(i>=gap) expect(tones[i]).not.toBe(tones[i-gap]);
 });
});
