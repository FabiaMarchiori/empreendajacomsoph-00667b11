import joiasHero from "@/assets/suppliers/categories/joias/joias-hero-premium.webp";
import { joiasIllustrations, joiasApprovedArtwork } from "./joias-assets";
import presentesHero from "@/assets/suppliers/categories/presentes/presentes-hero-premium.webp";
import { presentesIllustrations, presentesApprovedArtwork } from "./presentes-assets";
import utilidadesHero from "@/assets/suppliers/categories/utilidades/utilidades-hero-premium.webp";
import { utilidadesIllustrations, utilidadesApprovedArtwork } from "./utilidades-assets";
import unhasHero from "@/assets/suppliers/categories/unhas/unhas-hero-premium.webp";
import { unhasIllustrations, unhasApprovedArtwork } from "./unhas-assets";
import cabelosHero from "@/assets/suppliers/categories/cabelos/cabelos-hero-premium.webp";
import { cabelosIllustrations, cabelosApprovedArtwork } from "./cabelos-assets";
import capinhasHero from "@/assets/suppliers/categories/capinhas/capinhas-hero-premium.webp";
import { capinhasIllustrations, capinhasApprovedArtwork } from "./capinhas-assets";
import papelariaHero from "@/assets/suppliers/categories/papelaria/papelaria-hero-premium.webp";
import { papelariaIllustrations, papelariaApprovedArtwork } from "./papelaria-assets";
import maquiagemHero from "@/assets/suppliers/categories/maquiagem/maquiagem-hero-premium.webp";
import { maquiagemIllustrations, maquiagemApprovedArtwork } from "./maquiagem-assets";
import garrafasHero from "@/assets/suppliers/categories/garrafas/garrafas-hero-premium.webp";
import { garrafasIllustrations, garrafasApprovedArtwork } from "./garrafas-assets";
import gamesHero from "@/assets/suppliers/categories/games/games-hero-premium.webp";
import { gamesIllustrations, gamesApprovedArtwork } from "./games-assets";
import embalagensHero from "@/assets/suppliers/categories/embalagens/embalagens-hero-premium.webp";
import { embalagensIllustrations, embalagensApprovedArtwork } from "./embalagens-assets";
import cosmeticosHero from "@/assets/suppliers/categories/cosmeticos/cosmeticos-hero-premium.webp";
import { cosmeticosIllustrations, cosmeticosApprovedArtwork } from "./cosmeticos-assets";
import aviamentosHero from "@/assets/suppliers/categories/aviamentos/aviamentos-hero-premium.webp";
import { aviamentosIllustrations, aviamentosApprovedArtwork } from "./aviamentos-assets";
import bagsHero from "@/assets/suppliers/categories/bolsas/luxo-em-azul-hero-premium.png";
import lacosHero from "@/assets/suppliers/categories/lacos/acessorios-cabelo-hero-premium.webp";
import { lacosIllustrations, lacosApprovedArtwork } from "./lacos-assets";
import { bagsApprovedArtwork } from "./bags-approved-artwork";
import { bagsCommercialNameHints, bagsSupplierSpecialties } from "./bags-supplier-specialties";
import { bagsStudioIllustrations } from "./bags-studio-assets";

export const supplierCardTones = ["violet", "turquoise", "magenta", "emerald", "blue", "coral"] as const;
export type SupplierCardTone = typeof supplierCardTones[number];
export interface SupplierIllustration { src: string; retina: string; label: string; family: string; key?: string; kind?: string; color?: string; }

/** Frontend illustrations only: never written to mockup_url or attributed to inventory. */
interface SupplierCategoryPresentation {
  illustrations: readonly SupplierIllustration[];
  hero: string;
  title?: string;
  heroCopyDesktopShift?: number;
  heroCopyCompactShift?: number;
  heroSize?: readonly [number, number];
  preloadHero?: boolean;
  approvedArtwork?: Readonly<Record<number, string>>;
  productFit?: { extraHeight: number; bottom: number; captionGap: number };
}
const categoryPresentations: Record<string, SupplierCategoryPresentation> = {
  "bijouterias-e-semijoias": {
    illustrations: joiasIllustrations, hero: joiasHero,
    title: "Bijouterias e Semijoias", heroSize: [2172, 724], preloadHero: true,
    approvedArtwork: joiasApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "presentes-e-pelucias": {
    illustrations: presentesIllustrations, hero: presentesHero,
    title: "Presentes e Pelúcias", heroSize: [2172, 724], preloadHero: true,
    approvedArtwork: presentesApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "utilidades-domesticas": {
    illustrations: utilidadesIllustrations, hero: utilidadesHero,
    title: "Utilidades Domésticas", heroSize: [2172, 724], preloadHero: true,
    approvedArtwork: utilidadesApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "unhas-e-cilios": {
    illustrations: unhasIllustrations, hero: unhasHero,
    title: "Unhas e Cílios", heroSize: [1774, 887], preloadHero: true,
    heroCopyDesktopShift: -96, heroCopyCompactShift: -72,
    approvedArtwork: unhasApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "perucas-e-cabelos": {
    illustrations: cabelosIllustrations, hero: cabelosHero,
    title: "Perucas e Cabelos", heroSize: [1672, 941], preloadHero: true,
    heroCopyDesktopShift: -96, heroCopyCompactShift: -72,
    approvedArtwork: cabelosApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "peliculas-e-capinhas": {
    illustrations: capinhasIllustrations, hero: capinhasHero,
    title: "Películas e Capinhas", heroSize: [1672, 941], preloadHero: true,
    heroCopyDesktopShift: -96, heroCopyCompactShift: -72,
    approvedArtwork: capinhasApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "papelaria-fofa": {
    illustrations: papelariaIllustrations, hero: papelariaHero,
    title: "Papelaria Fofa", heroSize: [2172, 724], preloadHero: true,
    approvedArtwork: papelariaApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  maquiagem: {
    illustrations: maquiagemIllustrations, hero: maquiagemHero,
    title: "Maquiagem", heroSize: [2172, 724], preloadHero: true,
    approvedArtwork: maquiagemApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "garrafas-e-marmitas": {
    illustrations: garrafasIllustrations,
    hero: garrafasHero, title: "Garrafas e Marmitas", heroSize: [2172, 724], preloadHero: true,
    approvedArtwork: garrafasApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "games-e-eletronicos": {
    illustrations: gamesIllustrations, hero: gamesHero,
    title: "Games e Eletrônicos", heroSize: [1672, 941], preloadHero: true,
    heroCopyDesktopShift: -96, heroCopyCompactShift: -72,
    approvedArtwork: gamesApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "embalagens-personalizadas": {
    illustrations: embalagensIllustrations, hero: embalagensHero,
    title: "Embalagens Personalizadas", heroSize: [1672, 941], preloadHero: true,
    heroCopyDesktopShift: -96, heroCopyCompactShift: -72,
    approvedArtwork: embalagensApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "cosmeticos-e-perfumes": {
    illustrations: cosmeticosIllustrations, hero: cosmeticosHero,
    title: "Cosméticos", heroSize: [2172, 724], preloadHero: true,
    approvedArtwork: cosmeticosApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "bolsas-mochilas-e-malas": {
    illustrations: bagsStudioIllustrations, hero: bagsHero,
  },
  "acessorios-e-lacos": {
    illustrations: lacosIllustrations, hero: lacosHero, approvedArtwork: lacosApprovedArtwork,
    heroSize: [2172, 724], preloadHero: true,
    // Keep the supplied unpadded silhouettes above the CTA and away from the caption.
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
  "aviamentos-armarinhos-e-artesanato": {
    illustrations: aviamentosIllustrations, hero: aviamentosHero,
    title: "Aviamentos, Armarinhos e Artesanato", heroCopyDesktopShift: -96, heroCopyCompactShift: -72,
    heroSize: [1672, 941], preloadHero: true, approvedArtwork: aviamentosApprovedArtwork,
    productFit: { extraHeight: 15, bottom: -10, captionGap: 36 },
  },
};

export const getSupplierCategoryPresentation = (slug: string) => categoryPresentations[slug];

// Only explicitly registered categories use this presentation.
export const isSupplierCardPilot = (slug?: string) => Boolean(slug && Object.prototype.hasOwnProperty.call(categoryPresentations, slug));

/** Stable colors use the complete catalog, independent of search/sort. */
export function createSupplierPresentations(slug: string, suppliers: readonly { id: number; nome_loja?: string }[]) {
  const config = categoryPresentations[slug];
  const ids = [...new Set(suppliers.map(s => s.id))].sort((a, b) => a - b);
  const illustrations = distributeSupplierIllustrations(slug, suppliers);
  return new Map(ids.map((id, index) => [id, {
    tone: supplierCardTones[index % supplierCardTones.length],
    illustration: config ? illustrations.get(id) : undefined,
  }]));
}

function stableScore(id: number, index: number) {
  let value = (id ^ Math.imul(index + 1, 0x9e3779b9)) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x85ebca6b);
  return (value ^ (value >>> 13)) >>> 0;
}

/** Assign against the complete catalog once, never the filtered/sorted view.
 * Explicit user-confirmed specialties take precedence over variety. Unknown
 * suppliers retain category-level illustrations without commercial claims.
 */
export function distributeSupplierIllustrations(slug: string, catalog: readonly { id: number; nome_loja?: string }[]) {
  const canonical = [...new Map(catalog.map(supplier => [supplier.id, supplier])).values()].sort((a, b) =>
    (a.nome_loja ?? "").localeCompare(b.nome_loja ?? "", "pt-BR", { numeric: true }) || a.id - b.id);
  const images = categoryPresentations[slug]?.illustrations ?? [];
  const preserved = new Map<number, number>();
  if (slug === "bolsas-mochilas-e-malas") for (const supplier of canonical) {
    const rule = bagsSupplierSpecialties[supplier.id];
    const kinds = rule?.kinds ?? bagsCommercialNameHints[supplier.id]?.kinds;
    const key = rule?.preferredKey ?? bagsApprovedArtwork[supplier.id];
    if (!key) continue;
    const index = images.findIndex(image => image.key === key && (!kinds || kinds.includes(image.kind ?? "")));
    if (index >= 0) preserved.set(supplier.id, index);
  }
  if (categoryPresentations[slug]?.approvedArtwork) for (const supplier of canonical) {
    const index = images.findIndex(image => image.key === categoryPresentations[slug].approvedArtwork?.[supplier.id]);
    if (index >= 0) preserved.set(supplier.id, index);
  }
  const usage = images.map((_, index) => [...preserved.values()].filter(chosen => chosen === index).length);
  const lastUsed = images.map(() => -1);
  const recent: number[] = [];
  const result = new Map<number, SupplierIllustration>();
  const repeatSpacing = Math.min(8, images.length - 1);
  for (const [position, supplier] of canonical.entries()) {
    const specialty = slug === "bolsas-mochilas-e-malas" ? bagsSupplierSpecialties[supplier.id] : undefined;
    const allowedKinds = specialty?.kinds ?? (slug === "bolsas-mochilas-e-malas" ? bagsCommercialNameHints[supplier.id]?.kinds : undefined);
    const compatible = images.map((_, index) => index).filter(index => !allowedKinds || allowedKinds.includes(images[index].kind ?? ""));
    const upcomingKeys = canonical.slice(position + 1, position + 4).map(next => { const index = preserved.get(next.id); return index === undefined ? undefined : images[index].key; }).filter(Boolean);
    const upcomingImages = images.filter(image => upcomingKeys.includes(image.key));
    const separated = compatible.filter(index => !recent.slice(-repeatSpacing).includes(index) && !upcomingKeys.includes(images[index].key));
    // A confirmed specialty always wins if visual spacing cannot be satisfied.
    const available = separated.length ? separated : compatible;
    const minimumUsage = Math.min(...available.map(index => usage[index]));
    const remainingFamilies = new Map<string, number>();
    for (const index of available) if (usage[index] === minimumUsage) {
      const family = images[index].family;
      remainingFamilies.set(family, (remainingFamilies.get(family) ?? 0) + 1);
    }
    const similarity = (index: number) => recent.slice(-3).reduce((penalty, previous, position, neighbors) => {
      const image = images[index], other = images[previous];
      const weight = position === neighbors.length - 1 ? 2 : 1;
      return penalty + weight * (
        (image.family === other.family ? 100 : 0) +
        (image.color === other.color ? 12 : 0) +
        (image.kind === other.kind ? 8 : 0)
      );
    }, 0) + (upcomingImages.some(next => next.family === images[index].family) ? 100 : 0) - (remainingFamilies.get(images[index].family) ?? 0) * 20;
    // Spread abundant families early, so the final unused models don't cluster.
    available.sort((a, b) => usage[a] - usage[b] || similarity(a) - similarity(b) || lastUsed[a] - lastUsed[b] || stableScore(supplier.id, a) - stableScore(supplier.id, b));
    const chosen = preserved.get(supplier.id) ?? available[0];
    if (chosen === undefined) continue;
    if (!preserved.has(supplier.id)) usage[chosen]++;
    lastUsed[chosen] = recent.length;
    recent.push(chosen);
    result.set(supplier.id, images[chosen]);
  }
  return result;
}

const supplierToneFamilies: Record<SupplierCardTone, string> = {
  violet: 'violet', turquoise: 'turquoise', magenta: 'pink',
  emerald: 'emerald', blue: 'blue', coral: 'pink',
};

/** Balance visible colors and avoid equal families beside/above in 1/2/3 columns. */
export function distributeSupplierTones(displayed: readonly { id: number }[]) {
  const usage = supplierCardTones.map(() => 0);
  const recent: SupplierCardTone[] = [];
  const result = new Map<number, SupplierCardTone>();
  for (const supplier of displayed) {
    const candidates = supplierCardTones.map((_, index) => index).filter(index =>
      !recent.slice(-3).some(tone => supplierToneFamilies[tone] === supplierToneFamilies[supplierCardTones[index]])
    );
    const warm = (tone: SupplierCardTone) => tone === "violet" || tone === "magenta" || tone === "coral";
    const warmthPenalty = (index: number) => warm(supplierCardTones[index]) && recent.length && warm(recent[recent.length - 1]) ? 1 : 0;
    candidates.sort((a, b) => (usage[a] + warmthPenalty(a)) - (usage[b] + warmthPenalty(b)) || stableScore(supplier.id, a) - stableScore(supplier.id, b));
    const chosen = candidates[0];
    const tone = supplierCardTones[chosen];
    usage[chosen]++;
    recent.push(tone);
    result.set(supplier.id, tone);
  }
  return result;
}
