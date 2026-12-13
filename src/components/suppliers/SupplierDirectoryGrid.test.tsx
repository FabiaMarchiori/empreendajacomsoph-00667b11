import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { SupabaseSupplier } from '@/hooks/useSupabaseSuppliers';
import { SupplierDirectoryGrid } from './SupplierDirectoryGrid';
import { createDirectoryPresentations } from './directory-presentation';
import { createSupplierPresentations, distributeSupplierTones } from './category-presentation';
const supplier = (id:number, name:string, slug='bolsas-mochilas-e-malas'):SupabaseSupplier => ({id,nome_loja:name,categorySlug:slug,categoria:'Bolsas',codigo_fornecedor:`F${id}`,logo_url:null,mockup_url:null,Whatsapp:null,Instagram_url:null,Endereco:null,created_at:null,isNew:false});
const catalog=[supplier(244,'ALEX MALAS'),supplier(67,'ALVARO ATACADÃO'),supplier(56,'AMANDA MALAS')];
describe('shared directory cards',()=>{
 it('uses the exact full-category artwork and default tones, independent of catalog order',()=>{
  const expected=createSupplierPresentations('bolsas-mochilas-e-malas',catalog);
  const tones=distributeSupplierTones(catalog);
  const actual=createDirectoryPresentations([...catalog].reverse());
  for(const s of catalog){expect(actual.get(s.id)?.illustration).toEqual(expected.get(s.id)?.illustration);expect(actual.get(s.id)?.tone).toBe(tones.get(s.id));}
 });
 it('keeps artwork stable for a single favorite and delegates removal to the existing callback',()=>{
  const toggle=vi.fn();
  const {container}=render(<MemoryRouter><SupplierDirectoryGrid catalog={catalog} suppliers={[catalog[1]]} isFavorite={()=>true} onToggleFavorite={toggle}/></MemoryRouter>);
  const original=createSupplierPresentations('bolsas-mochilas-e-malas',catalog).get(67)?.illustration;
  expect(container.querySelector('figure img')).toHaveAttribute('src',original?.src);
  fireEvent.click(screen.getByRole('button',{name:'Remover ALVARO ATACADÃO dos favoritos'}));
  expect(toggle).toHaveBeenCalledWith(67);
  expect(screen.getByRole('link',{name:'Ver fornecedor ALVARO ATACADÃO'})).toHaveAttribute('href','/fornecedores/importadoras-25/fornecedor/67');
 });
 it('applies the category material sequence to the visible result order',()=>{
  const {container}=render(<MemoryRouter><SupplierDirectoryGrid catalog={catalog} suppliers={[catalog[2],catalog[0],catalog[1]]} isFavorite={()=>false} onToggleFavorite={()=>{}}/></MemoryRouter>);
  const grid=container.querySelector('[data-supplier-identity="official"] .suppliers-official.supplier-pilot-mobile-pair-test .supplier-pilot-grid');
  expect(grid).not.toBeNull();
  const cards=Array.from(grid!.querySelectorAll('article'));
  expect(cards.map(card=>card.dataset.supplierId)).toEqual(['56','244','67']);
  expect(cards.map(card=>card.dataset.materialDesktop)).toEqual(['navy','raspberry','champagne']);
  expect(cards.map(card=>card.dataset.materialMobile)).toEqual(['navy','raspberry','blackberry']);
 });
 it('uses the shared card without inventing artwork when no category association exists',()=>{
  const s=supplier(999,'Sem associação','categoria-sem-redesign');
  const {container}=render(<MemoryRouter><SupplierDirectoryGrid catalog={[s]} suppliers={[s]} isFavorite={()=>false} onToggleFavorite={()=>{}}/></MemoryRouter>);
  expect(screen.getByRole('heading',{name:'Sem associação'})).toBeVisible();
  expect(container.querySelector('article.category-supplier-card')).not.toBeNull();
  expect(container.querySelector('figure')).toBeNull();
 });
});
