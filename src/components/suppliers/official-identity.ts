/** Route-scoped identity: no supplier records, access rules or URLs are changed. */
export const officialSupplierSlugs = [
  "acessorios-e-lacos", "aviamentos-armarinhos-e-artesanato", "bijouterias-e-semijoias",
  "bolsas-mochilas-e-malas", "cosmeticos-e-perfumes", "embalagens-personalizadas",
  "games-e-eletronicos", "garrafas-e-marmitas", "maquiagem", "papelaria-fofa",
  "peliculas-e-capinhas", "perucas-e-cabelos", "presentes-e-pelucias", "unhas-e-cilios", "utilidades-domesticas",
] as const;
export function isOfficialSupplierRoute(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return [
    "/fornecedores",
    "/fornecedores/importadoras-25",
    "/fornecedores/importadoras-25/categorias",
    "/fornecedores/bolsas-mochilas-malas/busca",
    "/fornecedores/bolsas-mochilas-malas/lista",
  ].includes(path)
    || officialSupplierSlugs.some(slug => path === `/fornecedores/importadoras-25/categoria/${slug}`);
}
const materials = ["navy", "raspberry", "champagne", "blackberry"] as const;
export function officialMaterialAttributes(index: number, desktopColumns = 3) {
  const tone = (columns: number) => materials[((index % columns) + Math.floor(index / columns) * 3) % materials.length];
  const action = (columns: number) => ((index % columns) + Math.floor(index / columns)) % 2 ? "champagne" : "rose";
  return {
    "data-material-desktop": tone(desktopColumns), "data-material-mobile": tone(2),
    "data-action-desktop": action(desktopColumns), "data-action-mobile": action(2),
    "data-quantity-tone": ["champagne", "pearl", "white"][index % 3],
  };
}
