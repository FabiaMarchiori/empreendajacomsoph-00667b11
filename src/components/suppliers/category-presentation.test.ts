import { describe, expect, it } from 'vitest';
import { createSupplierPresentations, isSupplierCardPilot, supplierCardTones } from './category-presentation';
import { supplierContactLinks } from './supplier-contact-links';

describe('isolated supplier category pilot', () => {
 it('enables only the canonical bags category', () => {
  expect(isSupplierCardPilot('bolsas-mochilas-e-malas')).toBe(true);
  for(const slug of ['pet-shop','bijuterias-semijoias','bolsas-mochilas-malas',undefined]) expect(isSupplierCardPilot(slug)).toBe(false);
 });
 it('balances six distinct images and tones deterministically before filtering', () => {
  const suppliers=Array.from({length:72},(_,i)=>({id:i+1}));
  const map=createSupplierPresentations('bolsas-mochilas-e-malas',suppliers);
  expect(createSupplierPresentations('bolsas-mochilas-e-malas',[...suppliers].reverse())).toEqual(map);
  expect(new Set([...map.values()].map(v=>v.illustration?.src)).size).toBe(6);
  for(const tone of supplierCardTones) expect([...map.values()].filter(v=>v.tone===tone)).toHaveLength(12);
  expect(map.get(12)).toEqual(createSupplierPresentations('bolsas-mochilas-e-malas',[...suppliers,{id:100}]).get(12));
 });
 it('does not assign pilot artwork to other categories', () => {
  expect(createSupplierPresentations('pet-shop',[{id:1}]).get(1)?.illustration).toBeUndefined();
 });
 it('uses registered contact data without inventing destinations', () => {
  expect(supplierContactLinks({Whatsapp:'+55 (11) 99999-9999',Instagram_url:'https://instagram.com/example',Endereco:'Rua A, 1'})).toEqual({whatsapp:'https://wa.me/5511999999999',instagram:'https://instagram.com/example',map:'https://maps.google.com/maps?q=Rua%20A%2C%201'});
 });
 it('keeps missing and unsafe contacts unavailable', () => {
  expect(supplierContactLinks({})).toEqual({whatsapp:null,instagram:null,map:null});
  expect(supplierContactLinks({Whatsapp:'abc123',Instagram_url:'javascript:alert(1)',Endereco:' '})).toEqual({whatsapp:null,instagram:null,map:null});
 });
});
