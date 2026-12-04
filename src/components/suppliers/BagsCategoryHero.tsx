import hero from '@/assets/suppliers/categories/bolsas/luxo-em-azul-hero-premium.png';

/** Full supplied composition, including its arc, floor and reflections. */
export function BagsCategoryHero() {
  return <div className="supplier-pilot-hero-background" style={{ backgroundImage: `url(${hero})` }} aria-hidden="true" />;
}
