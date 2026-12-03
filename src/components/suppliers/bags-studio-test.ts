import pinkBag from '@/assets/suppliers/studio-test/bolsa-rosa-matelasse-com-sombra.png';
import suitcase from '@/assets/suppliers/studio-test/mala-rose-gold-com-sombra.png';
import type { SupplierIllustration } from './category-presentation';

export type StudioTestTone = 'magenta' | 'turquoise';
export interface BagsStudioSample { tone: StudioTestTone; illustration: SupplierIllustration; }

const samples: readonly BagsStudioSample[] = [
  { tone: 'magenta', illustration: { src: pinkBag, retina: pinkBag, label: 'Bolsa rosa matelassê com sombra de chão', family: 'studio-pink-bag' } },
  { tone: 'turquoise', illustration: { src: suitcase, retina: suitcase, label: 'Mala rose gold com sombra de chão', family: 'studio-rose-suitcase' } },
];

/** Temporary presentation test: two full-catalog identities, never filtered positions. */
export function createBagsStudioSamples(slug: string, suppliers: readonly { id: number; nome_loja: string }[] = []) {
  if (slug !== 'bolsas-mochilas-e-malas') return new Map<number, BagsStudioSample>();
  const identities = [...suppliers].sort((a, b) => a.nome_loja.localeCompare(b.nome_loja, 'pt-BR', { numeric: true }) || a.id - b.id).slice(0, 2);
  return new Map(identities.map((supplier, index) => [supplier.id, samples[index]]));
}
