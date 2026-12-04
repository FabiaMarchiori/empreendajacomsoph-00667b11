import { bagsSupplierSpecialties } from "./bags-supplier-specialties";
import { bagsStudioIllustrations } from "./bags-studio-assets";

export const supplierCardTones = ["violet", "turquoise", "magenta", "emerald", "blue", "coral"] as const;
export type SupplierCardTone = typeof supplierCardTones[number];
export interface SupplierIllustration { src: string; retina: string; label: string; family: string; kind?: string; color?: string; }

/** Frontend illustrations only: never written to mockup_url or attributed to inventory. */
const categoryPresentations: Record<string, { illustrations: readonly SupplierIllustration[] }> = {
  "bolsas-mochilas-e-malas": {
    illustrations: bagsStudioIllustrations,
  },
};

// Expanding the asset registry does not enable a redesign in another category.
export const isSupplierCardPilot = (slug?: string) => slug === "bolsas-mochilas-e-malas";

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
  const usage = images.map(() => 0);
  const lastUsed = images.map(() => -1);
  const recent: number[] = [];
  const result = new Map<number, SupplierIllustration>();
  const repeatSpacing = Math.min(8, images.length - 1);
  for (const supplier of canonical) {
    const allowedKinds = isSupplierCardPilot(slug) ? bagsSupplierSpecialties[supplier.id]?.kinds : undefined;
    const compatible = images.map((_, index) => index).filter(index => !allowedKinds || allowedKinds.includes(images[index].kind ?? ""));
    const separated = compatible.filter(index => !recent.slice(-repeatSpacing).includes(index));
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
    }, 0) - (remainingFamilies.get(images[index].family) ?? 0) * 20;
    // Spread abundant families early, so the final unused models don't cluster.
    available.sort((a, b) => usage[a] - usage[b] || similarity(a) - similarity(b) || lastUsed[a] - lastUsed[b] || stableScore(supplier.id, a) - stableScore(supplier.id, b));
    const chosen = available[0];
    if (chosen === undefined) continue;
    usage[chosen]++;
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
    candidates.sort((a, b) => usage[a] - usage[b] || stableScore(supplier.id, a) - stableScore(supplier.id, b));
    const chosen = candidates[0];
    const tone = supplierCardTones[chosen];
    usage[chosen]++;
    recent.push(tone);
    result.set(supplier.id, tone);
  }
  return result;
}
