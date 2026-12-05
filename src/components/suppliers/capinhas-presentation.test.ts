import { describe, expect, it } from "vitest";
import { createSupplierPresentations, distributeSupplierTones, getSupplierCategoryPresentation } from "./category-presentation";
import { capinhasIllustrations, capinhasApprovedArtwork } from "./capinhas-assets";
const catalog = [{"id": 329, "nome_loja": "ALPHA CASE 65"}, {"id": 326, "nome_loja": "FLY ATACADISTA"}, {"id": 246, "nome_loja": "LASER TECH"}, {"id": 328, "nome_loja": "MX ELETRÔNICOS"}, {"id": 241, "nome_loja": "SHU CAPINHAS"}, {"id": 100, "nome_loja": "YX ACESSORIOS"}];
describe("approved phone-cases category", () => {
 it("uses each of the six supplied products once for the six real IDs", () => {
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations("peliculas-e-capinhas",catalog);
  expect(assigned.size).toBe(6);
  expect(capinhasIllustrations).toHaveLength(6);
  expect(new Set([...assigned.values()].map(p=>p.illustration?.src)).size).toBe(6);
  for(const supplier of catalog){
   expect(assigned.get(supplier.id)?.illustration?.key).toBe(capinhasApprovedArtwork[supplier.id]);
   expect(assigned.get(supplier.id)?.illustration?.src).toContain("/categories/capinhas/");
  }
  expect(catalog).toEqual(original);
  expect(createSupplierPresentations("peliculas-e-capinhas",[...catalog].reverse())).toEqual(assigned);
 });
 it("keeps the magnetic reference, separated child designs and the supplied Hero", () => {
  const assigned=createSupplierPresentations("peliculas-e-capinhas",catalog);
  expect(assigned.get(326)?.illustration?.kind).toBe("magnetic-case");
  expect(assigned.get(329)?.illustration?.family).toBe("bear");
  expect(assigned.get(241)?.illustration?.family).toBe("rabbit");
  expect(getSupplierCategoryPresentation("peliculas-e-capinhas").productFit).toEqual(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").productFit);
  expect(getSupplierCategoryPresentation("peliculas-e-capinhas").hero).toContain("capinhas-hero-premium");
 });
 it("separates neighboring color families in one, two and three columns", () => {
  const tones=distributeSupplierTones(catalog);
  const families=[...tones.values()].map(t=>t==="magenta"||t==="coral"?"pink":t);
  // Keep the approved shared balancing algorithm; it may reuse a separated tone.
  expect(new Set(tones.values()).size).toBeGreaterThanOrEqual(5);
  for(let i=0;i<families.length;i++)for(const gap of [1,2,3])if(i>=gap)expect(families[i]).not.toBe(families[i-gap]);
 });
});
