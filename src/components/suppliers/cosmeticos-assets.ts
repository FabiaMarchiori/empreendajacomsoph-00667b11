import type { SupplierIllustration } from "./category-presentation";
import image0_0 from "@/assets/suppliers/categories/cosmeticos/serum-rose-320.webp";
import image0_1 from "@/assets/suppliers/categories/cosmeticos/serum-rose-640.webp";
import image1_0 from "@/assets/suppliers/categories/cosmeticos/paleta-vibrante-320.webp";
import image1_1 from "@/assets/suppliers/categories/cosmeticos/paleta-vibrante-640.webp";
import image2_0 from "@/assets/suppliers/categories/cosmeticos/blush-bastao-320.webp";
import image2_1 from "@/assets/suppliers/categories/cosmeticos/blush-bastao-640.webp";
import image3_0 from "@/assets/suppliers/categories/cosmeticos/mascara-azul-320.webp";
import image3_1 from "@/assets/suppliers/categories/cosmeticos/mascara-azul-640.webp";
import image4_0 from "@/assets/suppliers/categories/cosmeticos/mascara-rosa-320.webp";
import image4_1 from "@/assets/suppliers/categories/cosmeticos/mascara-rosa-640.webp";
import image5_0 from "@/assets/suppliers/categories/cosmeticos/perfume-laco-320.webp";
import image5_1 from "@/assets/suppliers/categories/cosmeticos/perfume-laco-640.webp";
import image6_0 from "@/assets/suppliers/categories/cosmeticos/blush-compacto-320.webp";
import image6_1 from "@/assets/suppliers/categories/cosmeticos/blush-compacto-640.webp";
import image7_0 from "@/assets/suppliers/categories/cosmeticos/perfume-rubi-320.webp";
import image7_1 from "@/assets/suppliers/categories/cosmeticos/perfume-rubi-640.webp";
import image8_0 from "@/assets/suppliers/categories/cosmeticos/paleta-quente-320.webp";
import image8_1 from "@/assets/suppliers/categories/cosmeticos/paleta-quente-640.webp";
import image9_0 from "@/assets/suppliers/categories/cosmeticos/perfume-arabe-320.webp";
import image9_1 from "@/assets/suppliers/categories/cosmeticos/perfume-arabe-640.webp";
import image10_0 from "@/assets/suppliers/categories/cosmeticos/creme-facial-320.webp";
import image10_1 from "@/assets/suppliers/categories/cosmeticos/creme-facial-640.webp";
import image11_0 from "@/assets/suppliers/categories/cosmeticos/spray-verde-320.webp";
import image11_1 from "@/assets/suppliers/categories/cosmeticos/spray-verde-640.webp";
import image12_0 from "@/assets/suppliers/categories/cosmeticos/gloss-rosa-320.webp";
import image12_1 from "@/assets/suppliers/categories/cosmeticos/gloss-rosa-640.webp";
import image13_0 from "@/assets/suppliers/categories/cosmeticos/creme-azul-320.webp";
import image13_1 from "@/assets/suppliers/categories/cosmeticos/creme-azul-640.webp";
import image14_0 from "@/assets/suppliers/categories/cosmeticos/perfume-cristal-320.webp";
import image14_1 from "@/assets/suppliers/categories/cosmeticos/perfume-cristal-640.webp";

export const cosmeticosIllustrations: readonly SupplierIllustration[] = [
  { src: image0_0, retina: image0_1, key: "serum-rose", label: "Sérum rosé com conta-gotas", family: "skincare", kind: "skincare", color: "rose" },
  { src: image1_0, retina: image1_1, key: "paleta-vibrante", label: "Paleta de sombras em tons variados", family: "makeup", kind: "makeup", color: "multicolor" },
  { src: image2_0, retina: image2_1, key: "blush-bastao", label: "Blush rosa em bastão", family: "makeup", kind: "makeup", color: "pink" },
  { src: image3_0, retina: image3_1, key: "mascara-azul", label: "Pote azul de máscara capilar", family: "haircare", kind: "haircare", color: "blue" },
  { src: image4_0, retina: image4_1, key: "mascara-rosa", label: "Pote rosa de máscara capilar", family: "haircare", kind: "haircare", color: "pink" },
  { src: image5_0, retina: image5_1, key: "perfume-laco", label: "Frasco de perfume com laço rosa", family: "perfume", kind: "perfume", color: "pink" },
  { src: image6_0, retina: image6_1, key: "blush-compacto", label: "Blush compacto coral", family: "makeup", kind: "makeup", color: "coral" },
  { src: image7_0, retina: image7_1, key: "perfume-rubi", label: "Frasco de perfume rubi ornamentado", family: "arabian-perfume", kind: "arabian-perfume", color: "ruby" },
  { src: image8_0, retina: image8_1, key: "paleta-quente", label: "Paleta de sombras em tons quentes", family: "makeup", kind: "makeup", color: "nude" },
  { src: image9_0, retina: image9_1, key: "perfume-arabe", label: "Frasco de perfume árabe rubi", family: "arabian-perfume", kind: "arabian-perfume", color: "ruby" },
  { src: image10_0, retina: image10_1, key: "creme-facial", label: "Pote de creme facial com tampa rosé", family: "skincare", kind: "skincare", color: "ivory" },
  { src: image11_0, retina: image11_1, key: "spray-verde", label: "Frasco spray verde esmeralda", family: "bodycare", kind: "bodycare", color: "green" },
  { src: image12_0, retina: image12_1, key: "gloss-rosa", label: "Gloss labial rosa com aplicador", family: "makeup", kind: "makeup", color: "pink" },
  { src: image13_0, retina: image13_1, key: "creme-azul", label: "Bisnaga cosmética azul floral", family: "bodycare", kind: "bodycare", color: "blue" },
  { src: image14_0, retina: image14_1, key: "perfume-cristal", label: "Frasco de perfume rosa com cristal", family: "perfume", kind: "perfume", color: "rose" },
];

/** Illustrative only. Evidence and specialty limitations: docs/cosmeticos-fornecedores.md. */
export const cosmeticosApprovedArtwork: Readonly<Record<number, string>> = {
  240: "perfume-cristal", // ABU DHABI
  270: "perfume-arabe", // ALNASSIM PERFUMES
  231: "paleta-vibrante", // ALTÂNTICO ELETRÔNICO
  455: "perfume-laco", // APPLE BRAND - MAZEN
  350: "perfume-rubi", // BLY IMPORTACAO
  448: "perfume-cristal", // DOLCE LUNA PERFUMES
  449: "serum-rose", // DUBAI STORES
  269: "perfume-arabe", // EMIRATES STORE
  357: "perfume-laco", // FELAGGIL DISTRIBUIDORA
  334: "creme-facial", // FLORISA
  336: "perfume-rubi", // GOLD LUXOR
  170: "perfume-cristal", // GRASSE PERFUMARIA
  450: "perfume-laco", // INTERCONTINENTAL PERFUMES
  167: "blush-bastao", // LAPATTY COSMÉTICOS
  275: "spray-verde", // LINDA DE BONITA COSMÉTICOS
  335: "perfume-arabe", // MAREVIAN
  168: "paleta-quente", // MARIETA PERFUMES E COSMÉTICOS
  268: "perfume-rubi", // MIMIMEY PERFUMARIA ÁRABES
  244: "perfume-arabe", // PERFUMARIA ZEINAB
  355: "perfume-rubi", // QUIKI IMPORTADOS
  278: "gloss-rosa", // SHINE'S COSMÉTICOS
  236: "mascara-azul", // TABATA ATACADO (JUSTIN CHEN)
  262: "perfume-cristal", // UNGLE
  451: "creme-azul", // VIA ITÁLIA
  452: "mascara-rosa", // WCV IMPORTS
  169: "perfume-laco", // YE PERFUMARIA OFICIAL
  322: "blush-compacto", // YX ACESSORIOS
  234: "perfume-arabe", // ZABAY
  250: "perfume-rubi", // ZYNEX
};
