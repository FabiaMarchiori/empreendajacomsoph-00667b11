import aviamentos320 from "@/assets/importadoras/showcase/aviamentos-armarinhos-e-artesanato-320.webp";
import aviamentos640 from "@/assets/importadoras/showcase/aviamentos-armarinhos-e-artesanato-640.webp";
import image0_0 from "@/assets/importadoras/showcase/acessorios-e-lacos-320.webp";
import image0_1 from "@/assets/importadoras/showcase/acessorios-e-lacos-640.webp";
import image2_0 from "@/assets/importadoras/showcase/bijouterias-e-semijoias-320.webp";
import image2_1 from "@/assets/importadoras/showcase/bijouterias-e-semijoias-640.webp";
import image3_0 from "@/assets/importadoras/showcase/bolsas-mochilas-e-malas-320.webp";
import image3_1 from "@/assets/importadoras/showcase/bolsas-mochilas-e-malas-640.webp";
import image4_0 from "@/assets/importadoras/showcase/cosmeticos-e-perfumes-320.webp";
import image4_1 from "@/assets/importadoras/showcase/cosmeticos-e-perfumes-640.webp";
import image5_0 from "@/assets/importadoras/showcase/embalagens-personalizadas-320.webp";
import image5_1 from "@/assets/importadoras/showcase/embalagens-personalizadas-640.webp";
import image6_0 from "@/assets/importadoras/showcase/games-e-eletronicos-320.webp";
import image6_1 from "@/assets/importadoras/showcase/games-e-eletronicos-640.webp";
import image7_0 from "@/assets/importadoras/showcase/garrafas-e-marmitas-320.webp";
import image7_1 from "@/assets/importadoras/showcase/garrafas-e-marmitas-640.webp";
import image8_0 from "@/assets/importadoras/showcase/maquiagem-320.webp";
import image8_1 from "@/assets/importadoras/showcase/maquiagem-640.webp";
import image9_0 from "@/assets/importadoras/showcase/papelaria-fofa-320.webp";
import image9_1 from "@/assets/importadoras/showcase/papelaria-fofa-640.webp";
import image10_0 from "@/assets/importadoras/showcase/peliculas-e-capinhas-320.webp";
import image10_1 from "@/assets/importadoras/showcase/peliculas-e-capinhas-640.webp";
import image11_0 from "@/assets/importadoras/showcase/perucas-e-cabelos-320.webp";
import image11_1 from "@/assets/importadoras/showcase/perucas-e-cabelos-640.webp";
import image12_0 from "@/assets/importadoras/showcase/presentes-e-pelucias-320.webp";
import image12_1 from "@/assets/importadoras/showcase/presentes-e-pelucias-640.webp";
import image13_0 from "@/assets/importadoras/showcase/unhas-e-cilios-320.webp";
import image13_1 from "@/assets/importadoras/showcase/unhas-e-cilios-640.webp";
import image14_0 from "@/assets/importadoras/showcase/utilidades-domesticas-320.webp";
import image14_1 from "@/assets/importadoras/showcase/utilidades-domesticas-640.webp";
import hero from "@/assets/importadoras/showcase/categorias-hero.webp";

export const categoryShowcaseHero = hero;
export interface CategoryShowcaseVisual { slug: string; title: string; tone: string; image?: string; retina?: string }
export const categoryShowcaseVisuals: readonly CategoryShowcaseVisual[] = [
  { slug: "acessorios-e-lacos", title: "Acessórios e Laços", tone: "turquoise", image: image0_0, retina: image0_1 },
  { slug: "aviamentos-armarinhos-e-artesanato", title: "Aviamentos, Armarinhos e Artesanato", tone: "emerald", image: aviamentos320, retina: aviamentos640 },
  { slug: "bijouterias-e-semijoias", title: "Bijouterias e Semijoias", tone: "blue", image: image2_0, retina: image2_1 },
  { slug: "bolsas-mochilas-e-malas", title: "Bolsas, Mochilas e Malas", tone: "magenta", image: image3_0, retina: image3_1 },
  { slug: "cosmeticos-e-perfumes", title: "Cosméticos e Perfumes", tone: "coral", image: image4_0, retina: image4_1 },
  { slug: "embalagens-personalizadas", title: "Embalagens Personalizadas", tone: "blue", image: image5_0, retina: image5_1 },
  { slug: "games-e-eletronicos", title: "Games e Eletrônicos", tone: "emerald", image: image6_0, retina: image6_1 },
  { slug: "garrafas-e-marmitas", title: "Garrafas e Marmitas", tone: "turquoise", image: image7_0, retina: image7_1 },
  { slug: "maquiagem", title: "Maquiagem", tone: "violet", image: image8_0, retina: image8_1 },
  { slug: "papelaria-fofa", title: "Papelaria Fofa", tone: "violet", image: image9_0, retina: image9_1 },
  { slug: "peliculas-e-capinhas", title: "Películas e Capinhas", tone: "blue", image: image10_0, retina: image10_1 },
  { slug: "perucas-e-cabelos", title: "Perucas e Cabelos", tone: "magenta", image: image11_0, retina: image11_1 },
  { slug: "presentes-e-pelucias", title: "Presentes e Pelúcias", tone: "turquoise", image: image12_0, retina: image12_1 },
  { slug: "unhas-e-cilios", title: "Unhas e Cílios", tone: "emerald", image: image13_0, retina: image13_1 },
  { slug: "utilidades-domesticas", title: "Utilidades Domésticas", tone: "blue", image: image14_0, retina: image14_1 },
];

// Preserve existing presentation aliases; destinations still use the real category slug.
const aliases: Record<string, string> = { "bijuterias-e-semijoias": "bijouterias-e-semijoias", "mochilas-e-malas": "bolsas-mochilas-e-malas", "bolsas-mochilas-malas": "bolsas-mochilas-e-malas", "games-e-acessorios": "games-e-eletronicos", eletronicos: "games-e-eletronicos" };
export const getCategoryShowcaseVisual = (slug: string) => categoryShowcaseVisuals.find(item => item.slug === (aliases[slug] ?? slug));
