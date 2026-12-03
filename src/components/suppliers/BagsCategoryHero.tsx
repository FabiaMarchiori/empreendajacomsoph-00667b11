import scene from '@/assets/suppliers/categories/bolsas/hero-conjunto-bolsas-480.webp';
import sceneRetina from '@/assets/suppliers/categories/bolsas/hero-conjunto-bolsas-960.webp';
import blackBag from '@/assets/suppliers/categories/bolsas/bolsa-preta-corrente-320.webp';
import blackBagRetina from '@/assets/suppliers/categories/bolsas/bolsa-preta-corrente-640.webp';

/** The two supplied PNGs, layered like the approved reference; never a screenshot. */
export function BagsCategoryHero() {
  return <figure className="importadoras-nicho-header-art supplier-pilot-hero" aria-hidden="true">
    <img className="supplier-pilot-hero-scene" src={scene} srcSet={`${scene} 480w, ${sceneRetina} 960w`} sizes="(min-width: 1024px) 330px, 35vw" width="1536" height="1024" alt="" fetchPriority="high" decoding="async" draggable={false} />
    <img className="supplier-pilot-hero-front" src={blackBag} srcSet={`${blackBag} 320w, ${blackBagRetina} 640w`} sizes="(min-width: 1024px) 105px, 12vw" width="320" height="320" alt="" decoding="async" draggable={false} />
  </figure>;
}
