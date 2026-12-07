# Central de Fornecedores — Preview 36

Route: `/fornecedores`. Branch: `codex/bolsas-premium-prototipo-v2`.

## Scope

The page keeps its 13 existing records, descriptions, search, seven filters, two available routes, eleven existing interest modals and plan/access decisions. `ProductCard`, access hooks, news hooks and all data sources are unchanged. No internal category or supplier component is restyled. CSS requires `.suppliers-central--premium`.

The shared news banner accepts an optional image URL. Only this page supplies it; the default Home image, responsive sources, counts, conditions and destinations are unchanged. A regression test covers both image paths together.

Desktop available cards use two columns. Upcoming cards use a twelve-track grid with spans 3/3/3/3, 3/3/3/3, 4/4/4, so the final three occupy the full row. Below 850px of available container width, upcoming cards use two columns; below 320px they use one. Mobile filters scroll within their own nav. Existing global mobile menu, header, sidebar and footer are untouched.

## Assets

All 15 supplied PNGs are used: Hero, cart, thirteen card images. Full mapping, source sizes, WebP sizes and bytes: `central-premium-assets.json`.

Images were inspected on a contrasting background. The thirteen product compositions and cart have genuine RGBA transparency; the panoramic Hero is intentionally RGB. Only transparent margins are trimmed using the full nonzero-alpha bounds. Products, delicate details and existing shadows are retained. Card art is resized proportionally to at most 800px and encoded as lossless WebP; the Hero keeps its native 2172×724 pixels. No generated art or external image replaces the supplied files. Asset total: 6,461,284 bytes.

Card backgrounds combine a structural petrol/navy gradient, focal radial light, elliptical lower illumination and contact shading. Localized highlights at the upper/lower borders, soft image drop-shadows and pearl arrow controls complete the finish. No shared card CSS or global palette was edited. Hover does not move these cards. Focus and reduced motion are retained.

## Validation

- Production build passed; existing large-chunk warning remains.
- TypeScript app/node passed.
- ESLint on changed TS/TSX passed.
- 36 tests passed across Central, news banner, Importadoras Hub, supplier profile and supplier cards.
- Browser: 320, 375, 390, 430, 768, 1024, 1366 and 1920 CSS pixels; 1366×768 at device scale 1, 100% zoom.
- Checked image loading, no horizontal overflow, no title overflow, desktop 4/4/3 geometry, search/reset, filter, interest modal and both existing navigation destinations.
- Browser authentication/catalog requests are intercepted using a catalog snapshot; no production records are written. News counts remain supplied by the existing hook, never hardcoded from a prototype.

Global lint and previously documented legal-test issues outside scope were not changed. This is a Draft PR/preview change, without merge or production publication.

## Required reference pending

Neither RAR includes the announced final prototype screenshot: together they contain exactly the fifteen individual PNGs listed above. The implementation follows the written composition and supplied artwork. Pixel/finish comparison against that specific prototype remains pending its attachment; it must not be represented as visually approved or exactly matched before that comparison.
