import { describe, expect, it } from 'vitest';
import { createBagsStudioSamples } from './bags-studio-test';

describe('two-card studio evaluation', () => {
 it('selects only two alphabetical identities without mutating catalog order', () => {
  const suppliers=[{id:30,nome_loja:'Zeta'},{id:12,nome_loja:'Beta'},{id:7,nome_loja:'Alfa'},{id:20,nome_loja:'Gama'}];
  const samples=createBagsStudioSamples('bolsas-mochilas-e-malas',suppliers);
  expect([...samples.keys()]).toEqual([7,12]);
  expect([...samples.values()].map(s=>s.tone)).toEqual(['magenta','turquoise']);
  expect(suppliers.map(s=>s.id)).toEqual([30,12,7,20]);
  expect(createBagsStudioSamples('bolsas-mochilas-e-malas',[...suppliers].reverse())).toEqual(samples);
 });
 it('does not enable the test in other categories or invent missing suppliers', () => {
  expect(createBagsStudioSamples('pet-shop',[{id:1,nome_loja:'Alfa'}]).size).toBe(0);
  expect(createBagsStudioSamples('bolsas-mochilas-e-malas').size).toBe(0);
  expect(createBagsStudioSamples('bolsas-mochilas-e-malas',[{id:1,nome_loja:'Alfa'}]).size).toBe(1);
 });
});
