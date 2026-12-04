/** Full supplied composition, including its arc, floor and reflections. */
export function SupplierCategoryHero({ image, preload = false }: { image: string; preload?: boolean }) {
  return <>
    {preload && <link rel="preload" as="image" href={image} fetchPriority="high" />}
    <div className="supplier-pilot-hero-background" style={{ backgroundImage: `url(${image})` }} aria-hidden="true" />
  </>;
}
