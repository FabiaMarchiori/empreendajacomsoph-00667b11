import type { SupplierIllustration } from "./category-presentation";
import image0_0 from "@/assets/suppliers/categories/cabelos/peruca-afro-320.webp";
import image0_1 from "@/assets/suppliers/categories/cabelos/peruca-afro-640.webp";
import image1_0 from "@/assets/suppliers/categories/cabelos/peruca-bob-320.webp";
import image1_1 from "@/assets/suppliers/categories/cabelos/peruca-bob-640.webp";
import image2_0 from "@/assets/suppliers/categories/cabelos/mega-hair-loiro-320.webp";
import image2_1 from "@/assets/suppliers/categories/cabelos/mega-hair-loiro-640.webp";
import image3_0 from "@/assets/suppliers/categories/cabelos/trancas-jumbo-320.webp";
import image3_1 from "@/assets/suppliers/categories/cabelos/trancas-jumbo-640.webp";
import image4_0 from "@/assets/suppliers/categories/cabelos/peruca-preta-ondulada-320.webp";
import image4_1 from "@/assets/suppliers/categories/cabelos/peruca-preta-ondulada-640.webp";
import image5_0 from "@/assets/suppliers/categories/cabelos/peruca-cacheada-lace-320.webp";
import image5_1 from "@/assets/suppliers/categories/cabelos/peruca-cacheada-lace-640.webp";
import image6_0 from "@/assets/suppliers/categories/cabelos/aplique-presilhas-320.webp";
import image6_1 from "@/assets/suppliers/categories/cabelos/aplique-presilhas-640.webp";

export const cabelosIllustrations: readonly SupplierIllustration[] = [
  { src: image0_0, retina: image0_1, key: "peruca-afro", label: "Peruca afro cacheada preta", family: "afro", kind: "wig", color: "black" },
  { src: image1_0, retina: image1_1, key: "peruca-bob", label: "Peruca curta lisa estilo bob", family: "bob", kind: "wig", color: "brown" },
  { src: image2_0, retina: image2_1, key: "mega-hair-loiro", label: "Alongamento loiro ondulado", family: "extension", kind: "hair-extension", color: "blonde" },
  { src: image3_0, retina: image3_1, key: "trancas-jumbo", label: "Aplique de tranças jumbo", family: "braids", kind: "braids", color: "black" },
  { src: image4_0, retina: image4_1, key: "peruca-preta-ondulada", label: "Peruca longa preta ondulada", family: "waves", kind: "wig", color: "black" },
  { src: image5_0, retina: image5_1, key: "peruca-cacheada-lace", label: "Peruca castanha cacheada com lace frontal", family: "curls", kind: "lace-wig", color: "brown" },
  { src: image6_0, retina: image6_1, key: "aplique-presilhas", label: "Aplique castanho com presilhas", family: "clip-in", kind: "clip-in-extension", color: "brown" },
];

/** Illustrative only; evidence/limits: docs/cabelos-fornecedores.md. */
export const cabelosApprovedArtwork: Readonly<Record<number, string>> = {
  208: "aplique-presilhas", // CASANOVA
  476: "peruca-afro", // CHARME HAIR
  477: "peruca-bob", // 𝐋𝐈𝐋𝐈 𝐇𝐀𝐈𝐑 𝐂𝐀𝐁𝐄𝐋𝐎𝐒
  478: "mega-hair-loiro", // LINDA HAIR SÉ
  256: "peruca-cacheada-lace", // LIQUIDA LACES BRASIL OFICIAL
  479: "trancas-jumbo", // MUSA HAIR
  480: "peruca-preta-ondulada", // SOL HAIR
  261: "aplique-presilhas", // YELLOW HAIR L LOJA DE CABELOS
};
