import type { SupplierIllustration } from "./category-presentation";
import image0_0 from "@/assets/suppliers/categories/unhas/esmaltes-coloridos-320.webp";
import image0_1 from "@/assets/suppliers/categories/unhas/esmaltes-coloridos-640.webp";
import image1_0 from "@/assets/suppliers/categories/unhas/cilios-posticos-320.webp";
import image1_1 from "@/assets/suppliers/categories/unhas/cilios-posticos-640.webp";
import image2_0 from "@/assets/suppliers/categories/unhas/unhas-vermelhas-320.webp";
import image2_1 from "@/assets/suppliers/categories/unhas/unhas-vermelhas-640.webp";
import image3_0 from "@/assets/suppliers/categories/unhas/curvex-320.webp";
import image3_1 from "@/assets/suppliers/categories/unhas/curvex-640.webp";
import image4_0 from "@/assets/suppliers/categories/unhas/pinca-profissional-320.webp";
import image4_1 from "@/assets/suppliers/categories/unhas/pinca-profissional-640.webp";
import image5_0 from "@/assets/suppliers/categories/unhas/glitter-rosa-320.webp";
import image5_1 from "@/assets/suppliers/categories/unhas/glitter-rosa-640.webp";
import image6_0 from "@/assets/suppliers/categories/unhas/unhas-lilas-320.webp";
import image6_1 from "@/assets/suppliers/categories/unhas/unhas-lilas-640.webp";
import image7_0 from "@/assets/suppliers/categories/unhas/bandeja-cilios-320.webp";
import image7_1 from "@/assets/suppliers/categories/unhas/bandeja-cilios-640.webp";
import image8_0 from "@/assets/suppliers/categories/unhas/cabine-uv-led-320.webp";
import image8_1 from "@/assets/suppliers/categories/unhas/cabine-uv-led-640.webp";
import image9_0 from "@/assets/suppliers/categories/unhas/unhas-francesinhas-320.webp";
import image9_1 from "@/assets/suppliers/categories/unhas/unhas-francesinhas-640.webp";

export const unhasIllustrations: readonly SupplierIllustration[] = [
  { src: image0_0, retina: image0_1, key: "esmaltes-coloridos", label: "Kit de esmaltes coloridos", family: "polish", kind: "nail-polish", color: "multicolor" },
  { src: image1_0, retina: image1_1, key: "cilios-posticos", label: "Par de cílios postiços", family: "lashes", kind: "false-lashes", color: "black" },
  { src: image2_0, retina: image2_1, key: "unhas-vermelhas", label: "Unhas postiças vermelhas", family: "red-nails", kind: "press-on-nails", color: "red" },
  { src: image3_0, retina: image3_1, key: "curvex", label: "Curvador de cílios metálico", family: "curler", kind: "eyelash-curler", color: "rose-black" },
  { src: image4_0, retina: image4_1, key: "pinca-profissional", label: "Pinça para cílios", family: "tweezer", kind: "lash-tweezer", color: "rose" },
  { src: image5_0, retina: image5_1, key: "glitter-rosa", label: "Pote de glitter rosa iridescente", family: "glitter", kind: "nail-glitter", color: "pink" },
  { src: image6_0, retina: image6_1, key: "unhas-lilas", label: "Unhas postiças lilás com decoração floral", family: "pastel-nails", kind: "press-on-nails", color: "lilac" },
  { src: image7_0, retina: image7_1, key: "bandeja-cilios", label: "Bandeja com cílios postiços", family: "lashes", kind: "lash-tray", color: "pink-black" },
  { src: image8_0, retina: image8_1, key: "cabine-uv-led", label: "Cabine UV/LED para unhas", family: "lamp", kind: "nail-lamp", color: "white-pink" },
  { src: image9_0, retina: image9_1, key: "unhas-francesinhas", label: "Unhas postiças francesinhas", family: "pastel-nails", kind: "press-on-nails", color: "pink-white" },
];

/** Illustrative only; evidence/limits: docs/unhas-fornecedores.md. */
export const unhasApprovedArtwork: Readonly<Record<number, string>> = {
  307: "cabine-uv-led", // CHARME 25 SP
  281: "glitter-rosa", // DAFU
  489: "unhas-lilas", // DHY UNHAS
  490: "esmaltes-coloridos", // DOM DOCA ESMALTERIA
  166: "cilios-posticos", // LOJA X&D
  492: "unhas-vermelhas", // LOJA X&D
  215: "pinca-profissional", // MIMI LALA
  243: "unhas-francesinhas", // NITESCOBELEZA
  491: "bandeja-cilios", // OUTLET UNHAS E CÍLIOS
  162: "curvex", // QIU BIJOUX
  282: "cabine-uv-led", // TOP WORLD
};
