import type { SupplierIllustration } from "./category-presentation";
import image0_0 from "@/assets/suppliers/categories/garrafas/copo-unicornio-320.webp";
import image0_1 from "@/assets/suppliers/categories/garrafas/copo-unicornio-640.webp";
import image1_0 from "@/assets/suppliers/categories/garrafas/garrafa-submarino-320.webp";
import image1_1 from "@/assets/suppliers/categories/garrafas/garrafa-submarino-640.webp";
import image2_0 from "@/assets/suppliers/categories/garrafas/copo-unicornio-transparente-320.webp";
import image2_1 from "@/assets/suppliers/categories/garrafas/copo-unicornio-transparente-640.webp";
import image3_0 from "@/assets/suppliers/categories/garrafas/garrafa-submarino-lilas-320.webp";
import image3_1 from "@/assets/suppliers/categories/garrafas/garrafa-submarino-lilas-640.webp";
import image4_0 from "@/assets/suppliers/categories/garrafas/marmitas-modulares-320.webp";
import image4_1 from "@/assets/suppliers/categories/garrafas/marmitas-modulares-640.webp";
import image5_0 from "@/assets/suppliers/categories/garrafas/garrafa-termica-unicornio-320.webp";
import image5_1 from "@/assets/suppliers/categories/garrafas/garrafa-termica-unicornio-640.webp";
import image6_0 from "@/assets/suppliers/categories/garrafas/marmita-chocolate-320.webp";
import image6_1 from "@/assets/suppliers/categories/garrafas/marmita-chocolate-640.webp";
import image7_0 from "@/assets/suppliers/categories/garrafas/marmita-nuvem-320.webp";
import image7_1 from "@/assets/suppliers/categories/garrafas/marmita-nuvem-640.webp";
import image8_0 from "@/assets/suppliers/categories/garrafas/marmita-unicornio-aberta-320.webp";
import image8_1 from "@/assets/suppliers/categories/garrafas/marmita-unicornio-aberta-640.webp";
import image9_0 from "@/assets/suppliers/categories/garrafas/marmita-ursinho-rosa-320.webp";
import image9_1 from "@/assets/suppliers/categories/garrafas/marmita-ursinho-rosa-640.webp";
import image10_0 from "@/assets/suppliers/categories/garrafas/marmita-astronauta-320.webp";
import image10_1 from "@/assets/suppliers/categories/garrafas/marmita-astronauta-640.webp";
import image11_0 from "@/assets/suppliers/categories/garrafas/copo-gatinhos-320.webp";
import image11_1 from "@/assets/suppliers/categories/garrafas/copo-gatinhos-640.webp";
import image12_0 from "@/assets/suppliers/categories/garrafas/copo-transparente-320.webp";
import image12_1 from "@/assets/suppliers/categories/garrafas/copo-transparente-640.webp";
import image13_0 from "@/assets/suppliers/categories/garrafas/marmita-picole-320.webp";
import image13_1 from "@/assets/suppliers/categories/garrafas/marmita-picole-640.webp";
import image14_0 from "@/assets/suppliers/categories/garrafas/marmita-batata-320.webp";
import image14_1 from "@/assets/suppliers/categories/garrafas/marmita-batata-640.webp";

export const garrafasIllustrations: readonly SupplierIllustration[] = [
  { src: image0_0, retina: image0_1, key: "copo-unicornio", label: "Copo infantil de unicórnio com alças", family: "unicorn", kind: "cup", color: "cream-purple" },
  { src: image1_0, retina: image1_1, key: "garrafa-submarino", label: "Garrafa submarino rosa e azul", family: "submarine", kind: "bottle", color: "pink-blue" },
  { src: image2_0, retina: image2_1, key: "copo-unicornio-transparente", label: "Copo transparente de unicórnio com canudo", family: "unicorn", kind: "cup", color: "pink" },
  { src: image3_0, retina: image3_1, key: "garrafa-submarino-lilas", label: "Garrafa submarino lilás com alça", family: "submarine", kind: "bottle", color: "lilac" },
  { src: image4_0, retina: image4_1, key: "marmitas-modulares", label: "Kit de marmitas modulares de encaixe", family: "blocks", kind: "modular-kit", color: "red-yellow-blue" },
  { src: image5_0, retina: image5_1, key: "garrafa-termica-unicornio", label: "Garrafa infantil de unicórnio com alça", family: "unicorn", kind: "bottle", color: "pink" },
  { src: image6_0, retina: image6_1, key: "marmita-chocolate", label: "Marmita temática de chocolate", family: "chocolate", kind: "lunchbox", color: "brown-cream" },
  { src: image7_0, retina: image7_1, key: "marmita-nuvem", label: "Marmita azul em formato de nuvem", family: "cloud", kind: "lunchbox", color: "blue" },
  { src: image8_0, retina: image8_1, key: "marmita-unicornio-aberta", label: "Marmita de unicórnio aberta com divisórias", family: "unicorn", kind: "lunchbox", color: "pink" },
  { src: image9_0, retina: image9_1, key: "marmita-ursinho-rosa", label: "Marmita rosa com tema de ursinho", family: "bear", kind: "lunchbox", color: "pink-blue" },
  { src: image10_0, retina: image10_1, key: "marmita-astronauta", label: "Marmita com tema de astronauta", family: "astronaut", kind: "lunchbox", color: "blue" },
  { src: image11_0, retina: image11_1, key: "copo-gatinhos", label: "Copo rosa com alças e estampa de gatos", family: "cats", kind: "cup", color: "pink" },
  { src: image12_0, retina: image12_1, key: "copo-transparente", label: "Copo transparente com alça laranja", family: "clear-cup", kind: "cup", color: "orange-blue" },
  { src: image13_0, retina: image13_1, key: "marmita-picole", label: "Marmita em formato de picolé", family: "popsicle", kind: "lunchbox", color: "pink-mint" },
  { src: image14_0, retina: image14_1, key: "marmita-batata", label: "Marmita temática de batata frita", family: "fries", kind: "lunchbox", color: "yellow-red" },
];

/** Illustrative only. Evidence and specialty limitations: docs/garrafas-fornecedores.md. */
export const garrafasApprovedArtwork: Readonly<Record<number, string>> = {
  29: "garrafa-submarino", // ABU BRASIL
  305: "copo-unicornio", // BRASWU
  289: "marmita-nuvem", // CASA NOBRE
  291: "marmitas-modulares", // CASANOVA
  279: "marmita-astronauta", // DAFU
  273: "copo-transparente", // DAHORA RELOGIOS
  313: "copo-unicornio-transparente", // DU CARECA
  227: "marmita-ursinho-rosa", // E MI ACESSÓRIOS
  277: "marmita-astronauta", // ESFERIUM
  285: "garrafa-submarino-lilas", // ISSAM DISTRIBUIDORA
  31: "copo-transparente", // KAKA ACESSÓRIOS E GARRAFAS
  247: "garrafa-termica-unicornio", // LASER TECH
  33: "copo-gatinhos", // MUNDO DAS NOVIDADES
  299: "marmitas-modulares", // NIPO CENTER ATACADISTA
  30: "marmita-chocolate", // POWER BOX
  319: "marmita-picole", // RIZZO EMBALAGENS E FESTAS
  32: "marmita-unicornio-aberta", // SUNCHAN ATACADO OFICIAL
  238: "marmita-nuvem", // TABATA ATACADO (JUSTIN CHEN)
  295: "marmita-batata", // VPA ATACADISTA
};
