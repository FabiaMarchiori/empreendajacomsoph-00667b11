import hero from '@/assets/suppliers/categories/bolsas/conjunto-luxuoso-de-malas-e-bolsas.png';

/** The supplied PNG, without additional illustrations, frames or effects. */
export function BagsCategoryHero() {
  return <figure className="importadoras-nicho-header-art supplier-pilot-hero" aria-hidden="true">
    <img className="supplier-pilot-hero-scene" src={hero} width="1448" height="1086" alt="" fetchPriority="high" decoding="async" draggable={false} />
  </figure>;
}
