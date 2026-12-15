import { describe, expect, it } from "vitest";
import { categorySelection, supplierCategories, supplierCategorySlug } from "./supplierCategories";

describe("categorias de fornecedores", () => {
  it("preserva a categoria principal legada, incluindo o valor cru enviado ao servidor", () => {
    const legacy = "ACESSÓRIOS E LAÇOS\n";
    expect(supplierCategories({ categoria: legacy })).toEqual(["ACESSÓRIOS E LAÇOS"]);
    expect(categorySelection(["ACESSÓRIOS E LAÇOS", "Moda Fitness"], legacy)).toEqual({
      categoria: legacy, categorias_adicionais: ["Moda Fitness"],
    });
  });

  it("retorna uma única associação por categoria, inclusive entre grafias equivalentes", () => {
    const supplier = { categoria: "PAPELARIA FOFA", categorias_adicionais: ["Papelaria Fofa", "Moda Fitness", "Moda Fitness "] };
    expect(supplierCategories(supplier).map(supplierCategorySlug)).toEqual(["papelaria-fofa", "moda-fitness"]);
  });
});
