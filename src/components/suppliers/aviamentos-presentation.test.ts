import { describe, expect, it } from "vitest";
import { createSupplierPresentations, distributeSupplierTones, getSupplierCategoryPresentation } from "./category-presentation";
import { aviamentosIllustrations, aviamentosApprovedArtwork } from "./aviamentos-assets";
const catalog = [{"id": 406, "nome_loja": "ARMARINHOS MALULI"}, {"id": 407, "nome_loja": "BIJOUTERIAS APARECIDA"}, {"id": 409, "nome_loja": "KWS BORDADOS"}, {"id": 412, "nome_loja": "PINK BIJOUX"}, {"id": 413, "nome_loja": "REI DO ARMARINHO"}, {"id": 415, "nome_loja": "VANDIR AVIAMENTOS"}];
describe("approved sewing-supplies category", () => {
 it("uses each of the six supplied products once for the six real IDs", () => {
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations("aviamentos-armarinhos-e-artesanato",catalog);
  expect(assigned.size).toBe(6);
  expect(aviamentosIllustrations).toHaveLength(6);
  expect(new Set([...assigned.values()].map(p=>p.illustration?.src)).size).toBe(6);
  for(const supplier of catalog){
   expect(assigned.get(supplier.id)?.illustration?.key).toBe(aviamentosApprovedArtwork[supplier.id]);
   expect(assigned.get(supplier.id)?.illustration?.src).toContain("/categories/aviamentos/");
  }
  expect(catalog).toEqual(original);
  expect(createSupplierPresentations("aviamentos-armarinhos-e-artesanato",[...catalog].reverse())).toEqual(assigned);
 });
 it("keeps the embroidery reference and its own complete Hero", () => {
  const assigned=createSupplierPresentations("aviamentos-armarinhos-e-artesanato",catalog);
  expect(assigned.get(409)?.illustration?.kind).toBe("embroidery");
  expect(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").hero).toContain("aviamentos-hero-premium");
 });
 it("separates neighboring color families in one, two and three columns", () => {
  const tones=distributeSupplierTones(catalog);
  const families=[...tones.values()].map(t=>t==="magenta"||t==="coral"?"pink":t);
  expect(new Set(tones.values()).size).toBe(6);
  for(let i=0;i<families.length;i++)for(const gap of [1,2,3])if(i>=gap)expect(families[i]).not.toBe(families[i-gap]);
 });
});
