# Central de Fornecedores — Preview 36

Route: `/fornecedores`. Branch: `codex/bolsas-premium-prototipo-v2`.

## Scope

The page keeps its 13 existing records, descriptions, search, seven filters, two available routes, eleven existing interest modals and plan/access decisions. `ProductCard`, access hooks, news hooks and all data sources are unchanged. No internal category or supplier component is restyled. CSS requires `.suppliers-central--premium`.

The shared news banner accepts an optional image URL. Only this page supplies it; the default Home image, responsive sources, counts, conditions and destinations are unchanged. A regression test covers both image paths together.

Desktop available cards use two columns. Upcoming cards use a twelve-track grid with spans 3/3/3/3, 3/3/3/3, 4/4/4, so the final three occupy the full row. Below 950px of available container width, upcoming cards use two columns; below 325px they use one. Mobile filters scroll within their own nav. Existing global mobile menu, header, sidebar and footer are untouched.

## Assets

All 15 supplied PNGs are used: Hero, cart, thirteen card images. Full mapping, source sizes, WebP sizes and bytes: `central-premium-assets.json`.

Images were inspected on contrasting backgrounds. The new `Bagagens Rosa em Parede de Tijolos.png` replaces only the Central's bags composition; its brick background and original edge alpha are retained without CSS masks, blur or filters. The official `01 Oficial Central de Fornecedores Neon.png` is a visual reference only, never an application background.

Products are lossless WebP with real alpha. Eleven products and the cart had extremely faint outer residue (alpha 1–3/255) enlarging their bounds; crop bounds now use alpha >=4/255 plus a 0.9% safety margin, preserving the original pixels/alpha inside each crop, delicate edges and contact shadows. No recoloring or solid background was applied. The complete new bags image retains its full bounds. The Hero is unchanged at 2172×724. Updated asset total: 7,576,376 bytes. Mapping, dimensions and crop bounds are in the JSON manifest.

The Hero uses a two-line heading, larger products and masked navy integration; mobile uses a 180px composition with copy in the left 49% and products in the right 51%, without stacking. Only the empty left portion of the panoramic image is clipped; its entire product scene remains visible. Cards have four navy/petrol/light layers, stronger focal illumination, localized upper glints and a concentrated 3px lower light line instead of the old diffuse horizontal patch. Arrow controls now use horizontal arrows. The mobile final upcoming card is centered at the same width/height as its peers.

The former 850px container breakpoint incorrectly stacked the available cards when the desktop sidebar consumed space, especially under OS display scaling. They now retain two columns on desktop (>=1024px, and fine-pointer notebooks >=900px), while mobile/tablet use one available card per row. Inner image/title/control tracks adapt independently; there are no global sidebar changes. Upcoming cards adapt separately when width cannot support four readable columns.

## Validation

- Production build passed; existing large-chunk warning remains.
- TypeScript app/node passed.
- ESLint on changed TS/TSX passed.
- 36 tests passed across Central, news banner, Importadoras Hub, supplier profile and supplier cards.
- Browser: 320, 360, 375, 390, 402, 430, 768, 1024, 1280, 1366, 1440 and 1920 CSS pixels; requested desktop/mobile viewport heights and 100% zoom.
- Checked image loading, no horizontal overflow, no title overflow, desktop 4/4/3 geometry, search/reset, filter, interest modal and both existing navigation destinations.
- Browser authentication/catalog requests are intercepted using a catalog snapshot; no production records are written. News counts remain supplied by the existing hook, never hardcoded from a prototype.

Global lint and previously documented legal-test issues outside scope were not changed. This is a Draft PR/preview change, without merge or production publication.

## Visual reference

The official prototype was received in the refinement archive, together with the new bags artwork and a screenshot of the prior implementation. Compared composition, palette, product scale, title hierarchy, edge light and responsive behavior against it. Existing global header/sidebar/footer/menu and the supplied individual products remain unchanged even where the prototype depicts different details. Visual acceptance remains the user's decision; no production publication is authorized.

## Fine-correction pass

Only this page's CSS and this document changed. No asset file or application behavior changed. Desktop available cards shrink from 155 to 134px, upcoming from 138 to 128px by removing vertical padding while retaining the 126px product slot. Mobile upcoming cards shrink from 126 to 112px while their image track expands to 53% and retains 110px height; available cards shrink from 142 to 126px with a 52% image track. Names retain whole-word wrapping and the existing actions. Individual category details remain different where the supplied artwork itself differs from the prototype; no replacement image or artificial reconstruction was introduced.
