# Central de Fornecedores — Preview 36

Route `/fornecedores`, branch `codex/bolsas-premium-prototipo-v2`, Draft PR #36.

## Current approved-source implementation

The latest supplied reference is `Central de Fornecedores Neon.png`. It is used only for visual comparison. Three supplied backgrounds are used as independent CSS backgrounds:

- Fundo 01: `Imagem do ChatGPT 7 de dez. de 2026, 10_00_25-1.png` on the two available categories.
- Fundo 02: `Imagem do ChatGPT 7 de dez. de 2026, 10_00_30-2.png` on the eleven upcoming categories.
- Fundo 03: `Imagem do ChatGPT 7 de dez. de 2026, 10_00_30-3.png` only on this Central's news banner.

Each background keeps its native resolution and is encoded as lossless WebP. Decoded pixels were compared byte for byte with the supplied PNG. The images fill their panels completely so the full waves remain visible. No background filter, opacity reduction, blur, darkening gradient or competing pseudo-element is applied. Old CSS glow pseudo-elements and this page's banner SVG curves are disabled. Pearl borders and discreet external shadows remain.

The new transparent `Bolsas Luxuosas e Mala Rosa-2.png` replaces the brick composition. Only zero-alpha margins are removed and it is resized proportionally to 800px maximum, with lossless WebP encoding. No brick background, mask, blur, halo or colour filter is introduced. Hero, cart and the other twelve category images are retained. Mapping and exact dimensions are in `central-final-backgrounds.json` and `central-premium-assets.json`.

## Layout

- Available categories: two columns on desktop, including expanded/collapsed sidebar at 1366px and 1024px CSS widths; one column on mobile.
- Upcoming categories: three equal columns on desktop. Last two occupy the first two columns, without centering, stretching or filler cards.
- Mobile 360–430px: two equal columns; Fabricantes Nacionais occupies the first column of the last row at the same size. Single-column fallback only at 320px.
- Desktop category cards are compact at about 118px / 128px. Mobile upcoming cards are 110px, available cards 122px.
- Product images are left-aligned, proportional and bottom-aligned. Mobile track sizes vary by product shape rather than shrinking everything uniformly: e.g. Jaú 64%, Birigui 61%, Nova Serrana 59%, Fitness/Íntima 57%, Masculina/Semijoias 50%, with other products using the normal 53% track.
- Desktop news uses one horizontal row: cart, copy, pearl action button. About 110px high; button never moves underneath the copy at desktop widths.
- Mobile news uses a compact two-track layout and preserves the full supplied background waves.
- Hero is unchanged: desktop composition retained; mobile copy left (49%) and products right (51%) in a 180px horizontal composition.

All CSS remains scoped to `.suppliers-central--premium`. ProductCard behavior, names, descriptions, search, seven filters, two existing routes, eleven interest modals, news logic and access restrictions are unchanged. There are no new permissions, routes, suppliers or categories. Home, Importadoras Hub, categories, supplier cards/details, shell, bottom menu, footer and database remain outside scope.

## Validation

Build, TypeScript app/node, scoped ESLint and the existing 36 applicable tests are run. Browser validation uses an intercepted auth/catalog snapshot, with no production writes. Screenshots wait for all assets to load.

Checked: three image backgrounds without gradients/filters/opacity changes, native full waves, card count/order, three desktop columns, two mobile columns, last-row left alignment and equal card width, sidebar states, compact horizontal desktop banner, no page/title overflow, Hero separation and uncropped product scene, search/reset, filters, interest modal and existing navigation destinations. Four requested desktop resolutions are exercised with sidebar expanded/collapsed, plus 1024×576 to cover a smaller CSS viewport under OS scaling; requested mobile widths are exercised individually.

Known large-bundle warning and preexisting global lint/legal-test issues are not changed. Visual approval belongs to the user. No merge or production publication.
