import type { SupplierIllustration } from "./category-presentation";
import image0_0 from "@/assets/suppliers/categories/capinhas/capa-coelhinha-320.webp";
import image0_1 from "@/assets/suppliers/categories/capinhas/capa-coelhinha-640.webp";
import image1_0 from "@/assets/suppliers/categories/capinhas/capa-ursinho-320.webp";
import image1_1 from "@/assets/suppliers/categories/capinhas/capa-ursinho-640.webp";
import image2_0 from "@/assets/suppliers/categories/capinhas/capa-magnetica-320.webp";
import image2_1 from "@/assets/suppliers/categories/capinhas/capa-magnetica-640.webp";
import image3_0 from "@/assets/suppliers/categories/capinhas/capa-floral-320.webp";
import image3_1 from "@/assets/suppliers/categories/capinhas/capa-floral-640.webp";
import image4_0 from "@/assets/suppliers/categories/capinhas/capa-transparente-320.webp";
import image4_1 from "@/assets/suppliers/categories/capinhas/capa-transparente-640.webp";
import image5_0 from "@/assets/suppliers/categories/capinhas/capa-silicone-rosa-320.webp";
import image5_1 from "@/assets/suppliers/categories/capinhas/capa-silicone-rosa-640.webp";

export const capinhasIllustrations: readonly SupplierIllustration[] = [
  { src: image0_0, retina: image0_1, key: "capa-coelhinha", label: "Capinha rosa decorada com coelhinha", family: "rabbit", kind: "decorated-case", color: "pink" },
  { src: image1_0, retina: image1_1, key: "capa-ursinho", label: "Capinha de ursinho com roupa azul", family: "bear", kind: "decorated-case", color: "tan-blue" },
  { src: image2_0, retina: image2_1, key: "capa-magnetica", label: "Capinha preta com anel magnético", family: "magnetic", kind: "magnetic-case", color: "black" },
  { src: image3_0, retina: image3_1, key: "capa-floral", label: "Capinha com estampa floral aquarelada", family: "floral", kind: "printed-case", color: "blue-violet" },
  { src: image4_0, retina: image4_1, key: "capa-transparente", label: "Capinha transparente", family: "clear", kind: "clear-case", color: "clear" },
  { src: image5_0, retina: image5_1, key: "capa-silicone-rosa", label: "Capinha rosa de silicone", family: "silicone", kind: "silicone-case", color: "pink" },
];

/** Illustrative only; evidence and limits: docs/capinhas-fornecedores.md. */
export const capinhasApprovedArtwork: Readonly<Record<number, string>> = {
  329: "capa-ursinho", // ALPHA CASE 65
  326: "capa-magnetica", // FLY ATACADISTA
  246: "capa-transparente", // LASER TECH
  328: "capa-silicone-rosa", // MX ELETRÔNICOS
  241: "capa-coelhinha", // SHU CAPINHAS
  100: "capa-floral", // YX ACESSORIOS
};
