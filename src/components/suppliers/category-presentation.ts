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
export interface SupplierIllustration { src: string; retina: string; label: string; }

/** Frontend illustrations only: never written to mockup_url or attributed to inventory. */
const categoryPresentations: Record<string, { illustrations: readonly SupplierIllustration[] }> = {
  "bolsas-mochilas-e-malas": {
    illustrations: [
      { src: pinkBag, retina: pinkBagRetina, label: "Bolsa rosa" },
      { src: suitcase, retina: suitcaseRetina, label: "Mala rose gold" },
      { src: backpack, retina: backpackRetina, label: "Mochila preta" },
      { src: beigeBag, retina: beigeBagRetina, label: "Bolsa bege" },
      { src: sportsBag, retina: sportsBagRetina, label: "Bolsa esportiva rosa" },
      { src: briefcase, retina: briefcaseRetina, label: "Pasta executiva preta" },
    ],
  },
};

// Expanding the asset registry does not enable a redesign in another category.
export const isSupplierCardPilot = (slug?: string) => slug === "bolsas-mochilas-e-malas";

/** Use the unfiltered catalog, so sorting/searching never changes a supplier's look. */
export function createSupplierPresentations(slug: string, suppliers: readonly { id: number }[]) {
  const config = categoryPresentations[slug];
  const ids = [...new Set(suppliers.map(s => s.id))].sort((a, b) => a - b);
  return new Map(ids.map((id, index) => [id, {
    tone: supplierCardTones[index % supplierCardTones.length],
    illustration: config?.illustrations[index % config.illustrations.length],
  }]));
}
