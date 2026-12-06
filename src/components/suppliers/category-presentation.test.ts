import { describe, expect, it } from 'vitest';
import { createSupplierPresentations, isSupplierCardPilot, supplierCardTones, distributeSupplierIllustrations, distributeSupplierTones } from './category-presentation';
import { bagsCommercialNameHints, bagsSupplierSpecialties } from './bags-supplier-specialties';
import { bagsStudioIllustrations } from './bags-studio-assets';
import { supplierContactLinks } from './supplier-contact-links';

describe('isolated supplier category pilot', () => {
 it('enables only explicitly authorized categories', () => {
  expect(isSupplierCardPilot('bolsas-mochilas-e-malas')).toBe(true);
  expect(isSupplierCardPilot('acessorios-e-lacos')).toBe(true);
  expect(isSupplierCardPilot('aviamentos-armarinhos-e-artesanato')).toBe(true);
  expect(isSupplierCardPilot('cosmeticos-e-perfumes')).toBe(true);
  expect(isSupplierCardPilot('embalagens-personalizadas')).toBe(true);
  expect(isSupplierCardPilot('games-e-eletronicos')).toBe(true);
  expect(isSupplierCardPilot('garrafas-e-marmitas')).toBe(true);
    expect(isSupplierCardPilot('maquiagem')).toBe(true);
    expect(isSupplierCardPilot('papelaria-fofa')).toBe(true);
    expect(isSupplierCardPilot('peliculas-e-capinhas')).toBe(true);
    expect(isSupplierCardPilot('perucas-e-cabelos')).toBe(true);
    expect(isSupplierCardPilot('unhas-e-cilios')).toBe(true);
    expect(isSupplierCardPilot('bijouterias-e-semijoias')).toBe(true);
    expect(isSupplierCardPilot('presentes-e-pelucias')).toBe(true);
    expect(isSupplierCardPilot('utilidades-domesticas')).toBe(true);
  for(const slug of ['pet-shop','bijuterias-semijoias','bolsas-mochilas-malas','constructor','toString',undefined]) expect(isSupplierCardPilot(slug)).toBe(false);
 });
 it('balances all 40 new images and tones deterministically before filtering', () => {
  const suppliers=Array.from({length:72},(_,i)=>({id:i+1}));
  const map=createSupplierPresentations('bolsas-mochilas-e-malas',suppliers);
  expect(createSupplierPresentations('bolsas-mochilas-e-malas',[...suppliers].reverse())).toEqual(map);
  expect(new Set([...map.values()].map(v=>v.illustration?.src)).size).toBe(40);
  for(const tone of supplierCardTones) expect([...map.values()].filter(v=>v.tone===tone)).toHaveLength(12);
  expect(map.get(12)).toEqual(createSupplierPresentations('bolsas-mochilas-e-malas',[...suppliers,{id:100}]).get(12));
 });
 it('avoids adjacent repetitions in one, two and three columns, also after filters and sorting', () => {
  const catalog=Array.from({length:144},(_,id)=>({id:id+1000}));
  for(const shown of [catalog,catalog.slice().reverse(),catalog.filter(s=>s.id%5===0)]) {
   const mapped=distributeSupplierIllustrations('bolsas-mochilas-e-malas',shown);
   expect(distributeSupplierIllustrations('bolsas-mochilas-e-malas',shown)).toEqual(mapped);
   const paths=shown.map(s=>mapped.get(s.id)?.src);
   for(let i=0;i<paths.length;i++) for(const distance of [1,2,3,4,5,6,7,8]) if(i>=distance) expect(paths[i]).not.toBe(paths[i-distance]);
   if(shown.length>=40) expect(new Set(paths).size).toBe(40);
  }
 });
 it('uses exclusively the new transparent studio registry and balances every supplied model', () => {
  expect(bagsStudioIllustrations).toHaveLength(40);
  expect(new Set(bagsStudioIllustrations.map(image=>image.src)).size).toBe(40);
  expect(bagsStudioIllustrations.every(image=>image.src.includes('/bolsas/treated/'))).toBe(true);
  const catalog=Array.from({length:72},(_,i)=>({id:7+i*31}));
  const mapped=distributeSupplierIllustrations('bolsas-mochilas-e-malas',catalog);
  const images=[...mapped.values()];
  const counts=bagsStudioIllustrations.map(image=>images.filter(shown=>shown.src===image.src).length);
  expect(Math.min(...counts)).toBe(1);
  expect(Math.max(...counts)).toBe(2);
  expect(new Set(images.slice(0,40).map(image=>image.src)).size).toBe(40);
  // Similarity is best effort because the supplied pool includes many rose luggage variants.
  // Still avoid concentration rather than simply cycling the grouped source filenames.
  expect(images.filter((image,i)=>i>0&&image.family===images[i-1].family).length).toBeLessThan(5);
  let sameColorRun=1;
  for(let i=1;i<images.length;i++){
   sameColorRun=images[i].color===images[i-1].color?sameColorRun+1:1;
   expect(sameColorRun).toBeLessThanOrEqual(3);
  }
  expect(new Set(images.map(image=>image.kind))).toEqual(new Set(['handbag','luggage-set','backpack','duffel','briefcase','suitcase','school-backpack']));
 });
 it('prioritizes all 16 confirmed supplier IDs over visual variety and name spelling', () => {
  const catalog=[...Object.entries(bagsSupplierSpecialties).map(([id,rule])=>({id:Number(id),nome_loja:rule.name})),...Array.from({length:56},(_,i)=>({id:1000+i,nome_loja:`Outra loja ${i}`}))];
  const assigned=createSupplierPresentations('bolsas-mochilas-e-malas',catalog);
  expect(bagsSupplierSpecialties).toMatchObject({75:{kinds:['backpack']},64:{kinds:['school-backpack']},65:{kinds:['school-backpack']},60:{kinds:['suitcase','luggage-set']}});
  expect(Object.keys(bagsSupplierSpecialties)).toHaveLength(16);
  for(const [id,rule] of Object.entries(bagsSupplierSpecialties)) {
   expect(rule.kinds).toContain(assigned.get(Number(id))?.illustration?.kind);
   const renamed=catalog.map(s=>s.id===Number(id)?{...s,nome_loja:'Nome com outra grafia'}:s);
   expect(rule.kinds).toContain(createSupplierPresentations('bolsas-mochilas-e-malas',renamed).get(Number(id))?.illustration?.kind);
  }
  expect(new Set([...assigned.values()].map(p=>p.illustration?.src)).size).toBe(40);
  expect(createSupplierPresentations('bolsas-mochilas-e-malas',[...catalog].reverse())).toEqual(assigned);
 });
 it('keeps the fifteen confirmed artworks and uses the approved child backpack for JM CRIANCAS', () => {
  const catalog=Object.entries(bagsSupplierSpecialties).map(([id,rule])=>({id:Number(id),nome_loja:rule.name}));
  const assigned=createSupplierPresentations('bolsas-mochilas-e-malas',catalog);
  for(const [id,rule] of Object.entries(bagsSupplierSpecialties)) expect(assigned.get(Number(id))?.illustration?.key).toBe(rule.preferredKey);
  expect(assigned.get(65)?.illustration?.key).toBe('36-mochila-escolar-azul-rosa');
  expect(assigned.get(64)?.illustration?.key).toBe('34-mochila-escolar-amarela');
 });
 it('avoids literal commercial-name mismatches without adding verified specialties or changing records', () => {
  const catalog=Object.entries(bagsCommercialNameHints).map(([id,rule])=>({id:Number(id),nome_loja:rule.name}));
  const original=structuredClone(catalog);
  const assigned=createSupplierPresentations('bolsas-mochilas-e-malas',catalog);
  for(const [id,rule] of Object.entries(bagsCommercialNameHints)) expect(rule.kinds).toContain(assigned.get(Number(id))?.illustration?.kind);
  expect(catalog).toEqual(original);
  expect(bagsSupplierSpecialties[394]).toBeUndefined();
 });
 it('does not give a neighboring generic supplier the artwork reserved for AMANDA MALAS', () => {
  const assigned=createSupplierPresentations('bolsas-mochilas-e-malas',[{id:394,nome_loja:'ALEX MALAS'},{id:75,nome_loja:'ALVARO ATACADÃO'},{id:60,nome_loja:'AMANDA MALAS'}]);
  expect(assigned.get(60)?.illustration?.key).toBe(bagsSupplierSpecialties[60].preferredKey);
  expect(assigned.get(394)?.illustration?.key).not.toBe(assigned.get(60)?.illustration?.key);
 });
 it('preserves already approved compatible illustrations outside the sixteen confirmed suppliers', () => {
  const assigned=createSupplierPresentations('bolsas-mochilas-e-malas',[{id:371,nome_loja:'ARARA DOURADA'},{id:385,nome_loja:'ROBB ACESSORIOS'},{id:363,nome_loja:'RED ROSA'}]);
  expect(assigned.get(371)?.illustration?.key).toBe('30-bolsa-esportiva-rosa-preta');
  expect(assigned.get(385)?.illustration?.key).toBe('35-mochila-escolar-azul');
  expect(assigned.get(363)?.illustration?.key).toBe('18-mala-rose-metalica');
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
