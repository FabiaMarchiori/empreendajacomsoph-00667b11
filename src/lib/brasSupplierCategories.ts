import { supplierCategorySlug } from "./supplierCategories";

const brasCategoryNames = [
  "Acessórios", "Calçados Brás", "Jeans", "Moda Boutique", "Moda Evangélica",
  "Moda Farm (estilo)", "Moda Feminina", "Moda Fitness", "Moda Importada",
  "Moda Infantil", "Moda Masculina", "Moda Plus Size", "Moda Praia", "Modinha",
  "T-shirts", "Tricot",
];

const titles = new Map(brasCategoryNames.map(name => [supplierCategorySlug(name), name]));

export const brasCategoryTitle = (slug: string) => titles.get(slug);
