import { describe, expect, it } from "vitest";
import { createSupplierPresentations, getSupplierCategoryPresentation, distributeSupplierTones } from "./category-presentation";
import { embalagensApprovedArtwork, embalagensIllustrations } from "./embalagens-assets";
const catalog = [{"id": 346, "nome_loja": "EMBALAGENS DUBAI"}, {"id": 137, "nome_loja": "FOUR STAR IMPORTADORA"}, {"id": 136, "nome_loja": "ISSAM DISTRIBUIDORA"}, {"id": 139, "nome_loja": "KDU EMBALAGEM"}, {"id": 301, "nome_loja": "NIPO CENTER ATACADISTA"}, {"id": 138, "nome_loja": "O REI DAS EMBALAGENS"}, {"id": 224, "nome_loja": "PAPEL MANIA EMBALAGENS"}, {"id": 141, "nome_loja": "RIZZO EMBALAGENS E FESTAS"}, {"id": 454, "nome_loja": "SOLIDER"}, {"id": 140, "nome_loja": "VIP EMBALAGENS"}];
describe("packaging category uses the approved shared presentation", () => {
 it("assigns every supplied product once to the ten real suppliers without changing records", () => {
  const original = structuredClone(catalog);
  const assigned = createSupplierPresentations("embalagens-personalizadas", catalog);
  expect(assigned.size).toBe(10);
  expect(embalagensIllustrations).toHaveLength(10);
  expect(new Set([...assigned.values()].map(p => p.illustration?.key)).size).toBe(10);
  for(const s of catalog) expect(assigned.get(s.id)?.illustration?.key).toBe(embalagensApprovedArtwork[s.id]);
  expect(createSupplierPresentations("embalagens-personalizadas", [...catalog].reverse())).toEqual(assigned);
  expect(catalog).toEqual(original);
 });
 it("keeps references compatible with the registered packaging examples and the existing Hero fit", () => {
  const assigned = createSupplierPresentations("embalagens-personalizadas", catalog);
  expect(assigned.get(137)?.illustration?.kind).toBe("kraft-pouch");
  expect(assigned.get(136)?.illustration?.kind).toBe("food-box");
  expect(assigned.get(138)?.illustration?.kind).toBe("paper-bag");
  expect(assigned.get(140)?.illustration?.kind).toBe("plastic-bag");
  const config = getSupplierCategoryPresentation("embalagens-personalizadas");
  expect(config.hero).toContain("embalagens-hero-premium");
  expect(config.heroSize).toEqual([1672,941]);
  expect(config.title).toBe("Embalagens Personalizadas");
  expect(config.productFit).toEqual(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").productFit);
 });
 it("preserves the approved neighboring color separation for one, two and three columns", () => {
  const families = [...distributeSupplierTones(catalog).values()].map(t => t === "magenta" || t === "coral" ? "pink" : t);
  expect(new Set(families).size).toBe(5);
  for(let i=0;i<families.length;i++)for(const gap of [1,2,3])if(i>=gap)expect(families[i]).not.toBe(families[i-gap]);
 });
});
