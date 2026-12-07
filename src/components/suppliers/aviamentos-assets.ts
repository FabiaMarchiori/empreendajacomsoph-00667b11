import type { SupplierIllustration } from "./category-presentation";
import image0_0 from "@/assets/suppliers/categories/aviamentos/linhas-coloridas-320.webp";
import image0_1 from "@/assets/suppliers/categories/aviamentos/linhas-coloridas-640.webp";
import image1_0 from "@/assets/suppliers/categories/aviamentos/bastidor-floral-320.webp";
import image1_1 from "@/assets/suppliers/categories/aviamentos/bastidor-floral-640.webp";
import image2_0 from "@/assets/suppliers/categories/aviamentos/novelos-agulhas-320.webp";
import image2_1 from "@/assets/suppliers/categories/aviamentos/novelos-agulhas-640.webp";
import image3_0 from "@/assets/suppliers/categories/aviamentos/botoes-coloridos-320.webp";
import image3_1 from "@/assets/suppliers/categories/aviamentos/botoes-coloridos-640.webp";
import image4_0 from "@/assets/suppliers/categories/aviamentos/fitas-cetim-320.webp";
import image4_1 from "@/assets/suppliers/categories/aviamentos/fitas-cetim-640.webp";
import image5_0 from "@/assets/suppliers/categories/aviamentos/renda-creme-320.webp";
import image5_1 from "@/assets/suppliers/categories/aviamentos/renda-creme-640.webp";

export const aviamentosIllustrations: readonly SupplierIllustration[] = [
  { src: image0_0, retina: image0_1, key: "linhas-coloridas", label: "Carretéis de linhas coloridas", family: "thread", kind: "thread", color: "multicolor" },
  { src: image1_0, retina: image1_1, key: "bastidor-floral", label: "Bastidor com bordado floral", family: "embroidery", kind: "embroidery", color: "pink" },
  { src: image2_0, retina: image2_1, key: "novelos-agulhas", label: "Novelos de lã com agulhas de tricô", family: "yarn", kind: "yarn", color: "pink-turquoise" },
  { src: image3_0, retina: image3_1, key: "botoes-coloridos", label: "Botões coloridos", family: "buttons", kind: "buttons", color: "multicolor" },
  { src: image4_0, retina: image4_1, key: "fitas-cetim", label: "Carretéis de fitas de cetim coloridas", family: "ribbon", kind: "ribbon", color: "multicolor" },
  { src: image5_0, retina: image5_1, key: "renda-creme", label: "Rolo de renda creme", family: "lace", kind: "lace", color: "ivory" },
];

/** Category illustrations only, never attributed to inventory. */
export const aviamentosApprovedArtwork: Readonly<Record<number, string>> = {
  406: "linhas-coloridas", // ARMARINHOS MALULI
  407: "fitas-cetim", // BIJOUTERIAS APARECIDA
  409: "bastidor-floral", // KWS BORDADOS
  412: "botoes-coloridos", // PINK BIJOUX
  413: "novelos-agulhas", // REI DO ARMARINHO
  415: "renda-creme", // VANDIR AVIAMENTOS
};
