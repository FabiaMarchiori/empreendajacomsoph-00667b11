import extra0 from "@/assets/suppliers/categories/bolsas/bolsa-bege-estruturada-320.webp";
import extra0Retina from "@/assets/suppliers/categories/bolsas/bolsa-bege-estruturada-640.webp";
import extra1 from "@/assets/suppliers/categories/bolsas/bolsa-preta-corrente-320.webp";
import extra1Retina from "@/assets/suppliers/categories/bolsas/bolsa-preta-corrente-640.webp";
import extra2 from "@/assets/suppliers/categories/bolsas/bolsa-rose-fecho-320.webp";
import extra2Retina from "@/assets/suppliers/categories/bolsas/bolsa-rose-fecho-640.webp";
import extra3 from "@/assets/suppliers/categories/bolsas/mochila-verde-oliva-320.webp";
import extra3Retina from "@/assets/suppliers/categories/bolsas/mochila-verde-oliva-640.webp";
import extra4 from "@/assets/suppliers/categories/bolsas/mochila-cinza-urbana-320.webp";
import extra4Retina from "@/assets/suppliers/categories/bolsas/mochila-cinza-urbana-640.webp";
import extra5 from "@/assets/suppliers/categories/bolsas/mala-azul-marinho-320.webp";
import extra5Retina from "@/assets/suppliers/categories/bolsas/mala-azul-marinho-640.webp";
import extra6 from "@/assets/suppliers/categories/bolsas/mala-rose-metalica-320.webp";
import extra6Retina from "@/assets/suppliers/categories/bolsas/mala-rose-metalica-640.webp";
import extra7 from "@/assets/suppliers/categories/bolsas/bolsa-esportiva-rose-320.webp";
import extra7Retina from "@/assets/suppliers/categories/bolsas/bolsa-esportiva-rose-640.webp";
import extra8 from "@/assets/suppliers/categories/bolsas/pasta-couro-caramelo-320.webp";
import extra8Retina from "@/assets/suppliers/categories/bolsas/pasta-couro-caramelo-640.webp";
import extra9 from "@/assets/suppliers/categories/bolsas/bolsa-viagem-bege-320.webp";
import extra9Retina from "@/assets/suppliers/categories/bolsas/bolsa-viagem-bege-640.webp";
import pinkBag from "@/assets/suppliers/categories/bolsas/bolsa-rosa-matelasse-320.webp";
import pinkBagRetina from "@/assets/suppliers/categories/bolsas/bolsa-rosa-matelasse-640.webp";
import suitcase from "@/assets/suppliers/categories/bolsas/mala-rose-gold-320.webp";
import suitcaseRetina from "@/assets/suppliers/categories/bolsas/mala-rose-gold-640.webp";
import backpack from "@/assets/suppliers/categories/bolsas/mochila-preta-320.webp";
import backpackRetina from "@/assets/suppliers/categories/bolsas/mochila-preta-640.webp";
import beigeBag from "@/assets/suppliers/categories/bolsas/bolsa-bege-320.webp";
import beigeBagRetina from "@/assets/suppliers/categories/bolsas/bolsa-bege-640.webp";
import sportsBag from "@/assets/suppliers/categories/bolsas/bolsa-esportiva-rosa-320.webp";
import sportsBagRetina from "@/assets/suppliers/categories/bolsas/bolsa-esportiva-rosa-640.webp";
import briefcase from "@/assets/suppliers/categories/bolsas/pasta-executiva-preta-320.webp";
import briefcaseRetina from "@/assets/suppliers/categories/bolsas/pasta-executiva-preta-640.webp";

export const supplierCardTones = ["violet", "turquoise", "magenta", "emerald", "blue", "coral"] as const;
export type SupplierCardTone = typeof supplierCardTones[number];
export interface SupplierIllustration { src: string; retina: string; label: string; family: string; }

/** Frontend illustrations only: never written to mockup_url or attributed to inventory. */
const categoryPresentations: Record<string, { illustrations: readonly SupplierIllustration[] }> = {
  "bolsas-mochilas-e-malas": {
    illustrations: [
      { family: "beige-handbag", src: extra0, retina: extra0Retina, label: "Bolsa bege estruturada" },
      { family: "black-quilted", src: extra1, retina: extra1Retina, label: "Bolsa preta com corrente" },
      { family: "rose-handbag", src: extra2, retina: extra2Retina, label: "Bolsa rosé" },
      { family: "olive-backpack", src: extra3, retina: extra3Retina, label: "Mochila verde oliva" },
      { family: "dark-backpack", src: extra4, retina: extra4Retina, label: "Mochila cinza urbana" },
      { family: "navy-suitcase", src: extra5, retina: extra5Retina, label: "Mala azul-marinho" },
      { family: "rose-suitcase", src: extra6, retina: extra6Retina, label: "Mala rosé metálica" },
      { family: "pink-duffel", src: extra7, retina: extra7Retina, label: "Bolsa esportiva rosé" },
      { family: "caramel-briefcase", src: extra8, retina: extra8Retina, label: "Pasta de couro caramelo" },
      { family: "beige-travel", src: extra9, retina: extra9Retina, label: "Bolsa de viagem bege" },

      { family: "pink-quilted", src: pinkBag, retina: pinkBagRetina, label: "Bolsa rosa" },
      { family: "rose-suitcase", src: suitcase, retina: suitcaseRetina, label: "Mala rose gold" },
      { family: "dark-backpack", src: backpack, retina: backpackRetina, label: "Mochila preta" },
      { family: "beige-handbag", src: beigeBag, retina: beigeBagRetina, label: "Bolsa bege" },
      { family: "pink-duffel", src: sportsBag, retina: sportsBagRetina, label: "Bolsa esportiva rosa" },
      { family: "black-briefcase", src: briefcase, retina: briefcaseRetina, label: "Pasta executiva preta" },
    ],
  },
};

// Expanding the asset registry does not enable a redesign in another category.
export const isSupplierCardPilot = (slug?: string) => slug === "bolsas-mochilas-e-malas";

/** Stable colors use the complete catalog, independent of search/sort. */
export function createSupplierPresentations(slug: string, suppliers: readonly { id: number }[]) {
  const config = categoryPresentations[slug];
  const ids = [...new Set(suppliers.map(s => s.id))].sort((a, b) => a - b);
  return new Map(ids.map((id, index) => [id, {
    tone: supplierCardTones[index % supplierCardTones.length],
    illustration: config?.illustrations[index % config.illustrations.length],
  }]));
}

function stableScore(id: number, index: number) {
  let value = (id ^ Math.imul(index + 1, 0x9e3779b9)) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x85ebca6b);
  return (value ^ (value >>> 13)) >>> 0;
}

/**
 * Rebalance the displayed order without random state. Avoid the preceding eight
 * images or visually similar products: horizontal neighbors and the card directly above in 1/2/3 columns.
 * Filters can change a category illustration to preserve adjacency, never data.
 */
export function distributeSupplierIllustrations(slug: string, displayed: readonly { id: number }[]) {
  const images = categoryPresentations[slug]?.illustrations ?? [];
  const spacing = Math.max(0, Math.min(8, new Set(images.map(image => image.family)).size - 1));
  const usage = images.map(() => 0);
  const recent: number[] = [];
  const result = new Map<number, SupplierIllustration>();
  for (const supplier of displayed) {
    const available = images.map((_, index) => index).filter(index => !recent.slice(-spacing).some(previous => previous === index || images[previous].family === images[index].family));
    available.sort((a, b) => usage[a] - usage[b] || stableScore(supplier.id, a) - stableScore(supplier.id, b));
    const chosen = available[0];
    if (chosen === undefined) continue;
    usage[chosen]++;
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
    candidates.sort((a, b) => usage[a] - usage[b] || stableScore(supplier.id, a) - stableScore(supplier.id, b));
    const chosen = candidates[0];
    const tone = supplierCardTones[chosen];
    usage[chosen]++;
    recent.push(tone);
    result.set(supplier.id, tone);
  }
  return result;
}
