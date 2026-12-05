import type { SupplierIllustration } from "./category-presentation";
import image0_0 from "@/assets/suppliers/categories/embalagens/sacola-kraft-320.webp";
import image0_1 from "@/assets/suppliers/categories/embalagens/sacola-kraft-640.webp";
import image1_0 from "@/assets/suppliers/categories/embalagens/caixa-rosa-doces-320.webp";
import image1_1 from "@/assets/suppliers/categories/embalagens/caixa-rosa-doces-640.webp";
import image2_0 from "@/assets/suppliers/categories/embalagens/sacola-metalizada-320.webp";
import image2_1 from "@/assets/suppliers/categories/embalagens/sacola-metalizada-640.webp";
import image3_0 from "@/assets/suppliers/categories/embalagens/caixa-roxa-presente-320.webp";
import image3_1 from "@/assets/suppliers/categories/embalagens/caixa-roxa-presente-640.webp";
import image4_0 from "@/assets/suppliers/categories/embalagens/kraft-zip-visor-320.webp";
import image4_1 from "@/assets/suppliers/categories/embalagens/kraft-zip-visor-640.webp";
import image5_0 from "@/assets/suppliers/categories/embalagens/sacola-roxa-320.webp";
import image5_1 from "@/assets/suppliers/categories/embalagens/sacola-roxa-640.webp";
import image6_0 from "@/assets/suppliers/categories/embalagens/caixa-magenta-presente-320.webp";
import image6_1 from "@/assets/suppliers/categories/embalagens/caixa-magenta-presente-640.webp";
import image7_0 from "@/assets/suppliers/categories/embalagens/envelope-metalizado-320.webp";
import image7_1 from "@/assets/suppliers/categories/embalagens/envelope-metalizado-640.webp";
import image8_0 from "@/assets/suppliers/categories/embalagens/sacola-turquesa-320.webp";
import image8_1 from "@/assets/suppliers/categories/embalagens/sacola-turquesa-640.webp";
import image9_0 from "@/assets/suppliers/categories/embalagens/caixa-coral-doces-320.webp";
import image9_1 from "@/assets/suppliers/categories/embalagens/caixa-coral-doces-640.webp";

export const embalagensIllustrations: readonly SupplierIllustration[] = [
  { src: image0_0, retina: image0_1, key: "sacola-kraft", label: "Sacola kraft com alças rosa", family: "paper-bag", kind: "paper-bag", color: "kraft" },
  { src: image1_0, retina: image1_1, key: "caixa-rosa-doces", label: "Caixa rosa com visor para doces", family: "food-box", kind: "food-box", color: "pink" },
  { src: image2_0, retina: image2_1, key: "sacola-metalizada", label: "Sacola metalizada rosa", family: "plastic-bag", kind: "plastic-bag", color: "pink" },
  { src: image3_0, retina: image3_1, key: "caixa-roxa-presente", label: "Caixa roxa de presente com laço", family: "gift-box", kind: "gift-box", color: "violet" },
  { src: image4_0, retina: image4_1, key: "kraft-zip-visor", label: "Embalagem kraft zip com visor", family: "kraft-pouch", kind: "kraft-pouch", color: "kraft" },
  { src: image5_0, retina: image5_1, key: "sacola-roxa", label: "Sacola roxa de presente com laço", family: "paper-bag", kind: "paper-bag", color: "violet" },
  { src: image6_0, retina: image6_1, key: "caixa-magenta-presente", label: "Caixa magenta de presente com laço", family: "gift-box", kind: "gift-box", color: "magenta" },
  { src: image7_0, retina: image7_1, key: "envelope-metalizado", label: "Envelope bolha metalizado rosa", family: "shipping-envelope", kind: "shipping-envelope", color: "pink" },
  { src: image8_0, retina: image8_1, key: "sacola-turquesa", label: "Sacola turquesa com alça vazada", family: "plastic-bag", kind: "plastic-bag", color: "turquoise" },
  { src: image9_0, retina: image9_1, key: "caixa-coral-doces", label: "Caixa coral com visor para doces", family: "food-box", kind: "food-box", color: "coral" },
];

/** Illustrative only. Evidence and specialty limitations: docs/embalagens-fornecedores.md. */
export const embalagensApprovedArtwork: Readonly<Record<number, string>> = {
  346: "caixa-magenta-presente", // EMBALAGENS DUBAI
  137: "kraft-zip-visor", // FOUR STAR IMPORTADORA
  136: "caixa-coral-doces", // ISSAM DISTRIBUIDORA
  139: "sacola-metalizada", // KDU EMBALAGEM
  301: "caixa-roxa-presente", // NIPO CENTER ATACADISTA
  138: "sacola-kraft", // O REI DAS EMBALAGENS
  224: "envelope-metalizado", // PAPEL MANIA EMBALAGENS
  141: "sacola-roxa", // RIZZO EMBALAGENS E FESTAS
  454: "caixa-rosa-doces", // SOLIDER
  140: "sacola-turquesa", // VIP EMBALAGENS
};
