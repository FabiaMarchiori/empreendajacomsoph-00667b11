import { describe, expect, it } from 'vitest';
import { createSupplierPresentations, isSupplierCardPilot, supplierCardTones, distributeSupplierIllustrations, distributeSupplierTones } from './category-presentation';
import { supplierContactLinks } from './supplier-contact-links';

describe('isolated supplier category pilot', () => {
 it('enables only the canonical bags category', () => {
  expect(isSupplierCardPilot('bolsas-mochilas-e-malas')).toBe(true);
  for(const slug of ['pet-shop','bijuterias-semijoias','bolsas-mochilas-malas',undefined]) expect(isSupplierCardPilot(slug)).toBe(false);
 });
 it('balances sixteen distinct images and tones deterministically before filtering', () => {
  const suppliers=Array.from({length:72},(_,i)=>({id:i+1}));
  const map=createSupplierPresentations('bolsas-mochilas-e-malas',suppliers);
  expect(createSupplierPresentations('bolsas-mochilas-e-malas',[...suppliers].reverse())).toEqual(map);
  expect(new Set([...map.values()].map(v=>v.illustration?.src)).size).toBe(16);
  for(const tone of supplierCardTones) expect([...map.values()].filter(v=>v.tone===tone)).toHaveLength(12);
  expect(map.get(12)).toEqual(createSupplierPresentations('bolsas-mochilas-e-malas',[...suppliers,{id:100}]).get(12));
 });
 it('avoids adjacent repetitions in one, two and three columns, also after filters and sorting', () => {
  const catalog=Array.from({length:144},(_,id)=>({id:id+1}));
  for(const shown of [catalog,catalog.slice().reverse(),catalog.filter(s=>s.id%5===0)]) {
   const mapped=distributeSupplierIllustrations('bolsas-mochilas-e-malas',shown);
   expect(distributeSupplierIllustrations('bolsas-mochilas-e-malas',shown)).toEqual(mapped);
   const families=shown.map(s=>mapped.get(s.id)?.family);
   for(let i=0;i<families.length;i++) for(const distance of [1,2,3,4,5,6,7,8]) if(i>=distance) expect(families[i]).not.toBe(families[i-distance]);
   const paths=shown.map(s=>mapped.get(s.id)?.src);
   for(let i=0;i<paths.length;i++) for(const distance of [1,2,3,4,5,6,7,8]) if(i>=distance) expect(paths[i]).not.toBe(paths[i-distance]);
   if(shown.length>16) expect(new Set(paths).size).toBe(16);
  }
 });
 it('keeps adjacent colors distinct with irregular real-world IDs, filters and sorting', () => {
  const suppliers=Array.from({length:144},(_,i)=>({id:7+i*31}));
  for(const shown of [suppliers,[...suppliers].reverse(),suppliers.filter(s=>s.id%4)]) {
   const tones=distributeSupplierTones(shown);
   expect(distributeSupplierTones(shown)).toEqual(tones);
   expect(new Set(tones.values()).size).toBe(6);
   const families=shown.map(s=>{const tone=tones.get(s.id);return tone==='magenta'||tone==='coral'?'pink':tone;});
   for(let i=0;i<families.length;i++) for(const distance of [1,2,3]) if(i>=distance) expect(families[i]).not.toBe(families[i-distance]);
  }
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
