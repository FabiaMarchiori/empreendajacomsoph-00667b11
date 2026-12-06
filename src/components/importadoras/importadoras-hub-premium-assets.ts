import categories320 from "@/assets/importadoras/hub-premium/categories-320.webp";
import categories640 from "@/assets/importadoras/hub-premium/categories-640.webp";
import stores320 from "@/assets/importadoras/hub-premium/stores-320.webp";
import stores640 from "@/assets/importadoras/hub-premium/stores-640.webp";
import saved320 from "@/assets/importadoras/hub-premium/saved-320.webp";
import saved640 from "@/assets/importadoras/hub-premium/saved-640.webp";
import explore320 from "@/assets/importadoras/hub-premium/explore-320.webp";
import explore640 from "@/assets/importadoras/hub-premium/explore-640.webp";
import search320 from "@/assets/importadoras/hub-premium/search-320.webp";
import search640 from "@/assets/importadoras/hub-premium/search-640.webp";
import favorites320 from "@/assets/importadoras/hub-premium/favorites-320.webp";
import favorites640 from "@/assets/importadoras/hub-premium/favorites-640.webp";
import back320 from "@/assets/importadoras/hub-premium/back-320.webp";
import back640 from "@/assets/importadoras/hub-premium/back-640.webp";
import hero from "@/assets/importadoras/hub-premium/hero.webp";

export const hubPremiumArtwork = {
  categories: { src: categories320, srcSet: `${categories320} 320w, ${categories640} 640w`, width: 1536, height: 1024 },
  stores: { src: stores320, srcSet: `${stores320} 320w, ${stores640} 640w`, width: 1312, height: 1199 },
  saved: { src: saved320, srcSet: `${saved320} 320w, ${saved640} 640w`, width: 1312, height: 1199 },
  explore: { src: explore320, srcSet: `${explore320} 320w, ${explore640} 640w`, width: 1362, height: 1155 },
  search: { src: search320, srcSet: `${search320} 320w, ${search640} 640w`, width: 1536, height: 1024 },
  favorites: { src: favorites320, srcSet: `${favorites320} 320w, ${favorites640} 640w`, width: 1312, height: 1199 },
  back: { src: back320, srcSet: `${back320} 320w, ${back640} 640w`, width: 1536, height: 1024 },
  hero: { src: hero, width: 2171, height: 724 },
} as const;
