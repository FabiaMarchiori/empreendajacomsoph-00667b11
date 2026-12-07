# Home premium — Preview 36

Route `/`, branch `codex/bolsas-premium-prototipo-v2`, Draft PR #36.

## Scope and preservation

Only Home markup, a Home-specific stylesheet/asset module, the Home copy assertion and new assets/docs are changed. Existing `home/assets.ts` is untouched because the global mobile menu uses its navigation icons. Sidebar, header, mobile menu, global footer component, shared news banner component and all business/access hooks remain unchanged.

Home still renders the existing five category links, nine tool links, four quick actions, dynamic first name, plan states and independent ERP states. News uses the existing hook and conditional, with the already-supported image override. No count, name or permission is hardcoded from the prototype. No new carousel, notification or profile interaction is introduced.

The footer's new styling is selected only when `.home-premium--approved` is present using a scoped `:has()` rule. It disappears on navigation away from Home. Original logo, copyright and all legal links are retained.

## Supplied artwork

All 17 visual files are used. `home-approved-assets.json` records each source, crop, dimensions and output bytes. The prototype `Pagina Home Aprovada.png` is reference-only and never used as an app background.

Hero and footer keep their native resolution. Fifteen foreground images are proportionally resized to at most 512px; almost-transparent outer margins are trimmed with alpha >=4/255 plus a 1% safety margin. Image pixels and alpha inside each crop remain unchanged before resampling. Lossless WebP decoded pixels match the prepared images exactly. No recoloring, blur, generated art or circular backdrop is applied to the nine tool artworks. The Soph shortcut now uses the separately supplied transparent smiling mascot inside a magenta CSS circle. Its tool-card illustration remains unchanged.

Total: 17 WebPs, 4,780,358 bytes. Hero uses eager loading and high fetch priority. Foreground images are lazy-loaded; fixed visual slots and aspect ratio reserve layout space.

## Layout and finish

- Hero uses the full panorama, independent live copy on the left and products on the right. Mobile has a purpose-built 206px horizontal composition, clipping only the empty left image margin. No extra Hero button or overlay gradient.
- News: supplied megaphone at left, turquoise label/title, live figures at right and existing action underneath them. Mobile uses a compact stacked group within the banner, without overlap.
- Five equal-diameter shortcut containers in one desktop row. Four CSS circles use turquoise/blue gradients; the transparent Soph mascot uses a magenta CSS circle. Mobile shows the first four shortcuts in one evenly distributed row, without scroll; the fifth remains available on desktop.
- Tool heading uses white/turquoise with a luminous vertical bar.
- Nine tool cards use three desktop columns and two mobile columns. Final mobile card stays in the first column at the same width. Desktop icon track is 44%, with independent text and translucent white-arrow control. Mobile uses a full-width 102px image slot over readable title/description, preserving all copy without truncation or hidden descriptions.
- Localized upper light, multitone gradients, fine borders, lower light core and soft product contact shadows follow the supplied palette. No additional icon circles or frames.
- Four existing quick actions form a desktop row and mobile 2×2 arrangement with white icons.
- Supplied footer waves style only Home, with the original logo and legal navigation.

## Validation

Build, TypeScript app/node, scoped ESLint and applicable tests are run. Browser validation covers requested mobile/desktop sizes, sidebar states, three/two tool columns, five desktop shortcut tracks, tool descriptions/links, last-card alignment, overflow, first-name variations including a valid long name, dynamic news disappearance and footer scope after navigation to Central. Existing Central count/grid/background behavior remains intact.

Screenshots use an intercepted auth/catalog snapshot, without writing production records. The real access hooks remain authoritative; a test account may show an additional ERP-module notice. Prototype figures and personal names never become production data.

The original shell and actual supplied source models remain intact even where the reference drawing differs. No redesign is declared visually approved merely because checks pass. No merge or production publication is authorized.

## Approved shortcut-only follow-up

The checklist and Soph shortcut images use centered, natural-ratio boxes at 86% and 88% of the unchanged circle height, respectively. The visible alpha silhouette stays inside the circle. The inherited `clip-path: circle(42%)` on the second shortcut is explicitly disabled; its internal crop, rather than the source asset, caused the missing clipboard edges. No mask or filter is used. The Soph artwork is optimized losslessly from `Robô Mascote Sorridente com Fones Ciano.png`, retaining source alpha and colours; no filters are used. Desktop keeps five shortcuts. Mobile <=767px hides only the fifth link visually and uses four equal grid tracks, maintaining 80px circles. A narrow 320px viewport uses the page's side gutters solely for this nav, preserving all four 80px circles. No tool card, Hero, banner, footer, global navigation or route was edited.
