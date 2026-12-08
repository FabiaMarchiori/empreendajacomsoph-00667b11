import { describe, expect, it } from "vitest";
import { officialMaterialAttributes, isOfficialSupplierRoute, officialSupplierSlugs } from "./official-identity";

describe("approved supplier identity scope", () => {
  it("opts in only the three landing routes and fifteen supplier lists", () => {
    expect(officialSupplierSlugs).toHaveLength(15);
    expect(isOfficialSupplierRoute("/fornecedores/")).toBe(true);
    for (const slug of officialSupplierSlugs) expect(isOfficialSupplierRoute(`/fornecedores/importadoras-25/categoria/${slug}`)).toBe(true);
    for (const path of ["/fornecedores", "/fornecedores/importadoras-25", "/fornecedores/importadoras-25/categorias"]) expect(isOfficialSupplierRoute(path)).toBe(true);
    for (const path of ["/", "/conta", "/fornecedores/importadoras-25/busca", "/fornecedores/importadoras-25/favoritos", "/fornecedores/importadoras-25/fornecedor/244", "/fornecedores/importadoras-25/categoria/pet-shop"]) expect(isOfficialSupplierRoute(path)).toBe(false);
  });
  it("avoids same-tone horizontal and vertical neighbours independently in each grid", () => {
    for (const columns of [2,3]) for (let i=0;i<75;i++) {
      const key=columns===3 ? "data-material-desktop" : "data-material-mobile";
      const current=officialMaterialAttributes(i)[key];
      if(i%columns) expect(current).not.toBe(officialMaterialAttributes(i-1)[key]);
      if(i>=columns) expect(current).not.toBe(officialMaterialAttributes(i-columns)[key]);
      expect(["navy","raspberry","champagne","blackberry"]).toContain(current);
    }
  });
  it("alternates supplier CTA finishes in both grids without relying on CSS position selectors", () => {
    for(const columns of [2,3]) for(let i=0;i<30;i++) {
      const key=columns===3 ? "data-action-desktop" : "data-action-mobile";
      if(i%columns) expect(officialMaterialAttributes(i)[key]).not.toBe(officialMaterialAttributes(i-1)[key]);
    }
  });
});
