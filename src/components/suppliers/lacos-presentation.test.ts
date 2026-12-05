import { describe, expect, it } from "vitest";
import { createSupplierPresentations, getSupplierCategoryPresentation } from "./category-presentation";
import { lacosIllustrations, lacosApprovedArtwork } from "./lacos-assets";
const catalog = [{"id": 405, "nome_loja": "ALEXSANDRA FAIXAS"}, {"id": 308, "nome_loja": "CHARME 25 SP"}, {"id": 38, "nome_loja": "DU CARECA"}, {"id": 39, "nome_loja": "DU CARECA PETIT"}, {"id": 226, "nome_loja": "E MI ACESSÓRIOS"}, {"id": 40, "nome_loja": "GALEGA ACESSÓRIOS"}, {"id": 232, "nome_loja": "GSA BIJOUTERIAS"}, {"id": 408, "nome_loja": "GSA LAÇOS"}, {"id": 35, "nome_loja": "MANIAGO BIJOUX"}, {"id": 47, "nome_loja": "MARIANA BIJOUX"}, {"id": 36, "nome_loja": "MAVÍ FERRAMENTAS"}, {"id": 347, "nome_loja": "MILTON CORTES"}, {"id": 410, "nome_loja": "MUNDO DO LAÇO"}, {"id": 37, "nome_loja": "PATRÍCIA LAÇOS"}, {"id": 411, "nome_loja": "PATRÍCIA LAÇOS"}, {"id": 414, "nome_loja": "REINO DOS LAÇOS"}, {"id": 34, "nome_loja": "VANDIR BOTÕES"}, {"id": 217, "nome_loja": "WEI WEI"}];

describe("approved accessories category", () => {
 it("keeps all 18 real records, 16 supplied models and stable ID associations", () => {
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations("acessorios-e-lacos",catalog);
  expect(assigned.size).toBe(18);
  expect(lacosIllustrations).toHaveLength(16);
  expect(new Set([...assigned.values()].map(x=>x.illustration?.key)).size).toBe(16);
  expect(createSupplierPresentations("acessorios-e-lacos",[...catalog].reverse())).toEqual(assigned);
  for(const supplier of catalog)expect(assigned.get(supplier.id)?.illustration?.key).toBe(lacosApprovedArtwork[supplier.id]);
  expect(catalog).toEqual(original);
  expect(catalog.filter(s=>s.nome_loja==="PATRÍCIA LAÇOS")).toHaveLength(2);
 });
 it("never borrows bags artwork or bags-only specialty rules", () => {
  const assigned=createSupplierPresentations("acessorios-e-lacos",[...catalog,{id:75,nome_loja:"Nova loja"}]);
  for(const item of assigned.values())expect(item.illustration?.src).toContain("/categories/lacos/");
  expect(getSupplierCategoryPresentation("acessorios-e-lacos").hero).toContain("acessorios-cabelo-hero-premium");
  expect(getSupplierCategoryPresentation("bolsas-mochilas-e-malas").hero).toContain("luxo-em-azul-hero-premium");
 });
 it("keeps the supplied variety away from adjacent duplicate models", () => {
  const assigned=createSupplierPresentations("acessorios-e-lacos",catalog);
  const images=catalog.map(s=>assigned.get(s.id)?.illustration?.key);
  for(let i=0;i<images.length;i++)for(const distance of [1,2,3])if(i>=distance)expect(images[i]).not.toBe(images[i-distance]);
 });
});
