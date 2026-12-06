import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { SupabaseSupplier } from '@/hooks/useSupabaseSuppliers';
import { CategorySupplierCard } from './CategorySupplierCard';
const supplier:SupabaseSupplier={id:42,nome_loja:'Loja real',codigo_fornecedor:'F0042',categoria:'Bolsas',categorySlug:'bolsas-mochilas-e-malas',logo_url:null,mockup_url:null,Whatsapp:null,Instagram_url:null,Endereco:null,created_at:null,isNew:false};
const illustration={src:'/approved.webp',retina:'/approved-640.webp',label:'Bolsa',family:'handbag'};
describe('commercial supplier card',()=>{
 it('preserves the profile URL and unavailable contacts without invented descriptions',()=>{
  render(<MemoryRouter><CategorySupplierCard supplier={supplier} illustration={illustration} category="Bolsas" tone="violet" isFavorite={false} isNew={false} onToggleFavorite={()=>{}} /></MemoryRouter>);
  expect(screen.getByRole('link',{name:'Ver fornecedor Loja real'})).toHaveAttribute('href','/fornecedores/importadoras-25/fornecedor/42');
  expect(screen.getByRole('button',{name:'WhatsApp não informado para Loja real'})).toBeDisabled();
  expect(screen.getByText('Cód. F0042')).toBeVisible();
  expect(screen.queryByText('NOVO')).toBeNull();
 });
 it('keeps favorites independent and replaces initials when a logo URL becomes available',()=>{
  const toggle=vi.fn();
  const view=(logo:string|null)=><MemoryRouter><CategorySupplierCard supplier={{...supplier,logo_url:logo}} illustration={illustration} category="Bolsas" tone="blue" isFavorite={false} isNew={true} onToggleFavorite={toggle} /></MemoryRouter>;
  const {rerender}=render(view(null));
  fireEvent.click(screen.getByRole('button',{name:'Adicionar Loja real aos favoritos'}));
  expect(toggle).toHaveBeenCalledWith(42);
  expect(screen.getByText('NOVO')).toBeVisible();
  rerender(view('https://example.test/original-logo.png'));
  expect(screen.getByAltText('Loja real')).toHaveAttribute('src','https://example.test/original-logo.png');
 });
 it('retains the full accessible name and one common template for long words and slashes',()=>{
  const name='LUIZA BOLSINHAS/ZS FACTORY';
  render(<MemoryRouter><CategorySupplierCard supplier={{...supplier,nome_loja:name}} illustration={illustration} category="Bolsas" tone="blue" isFavorite={false} isNew={false} onToggleFavorite={()=>{}} /></MemoryRouter>);
  const heading=screen.getByRole('heading',{name});
  expect(heading).toHaveAttribute('title',name);
  expect(heading.textContent).toBe(name);
  expect(heading.querySelectorAll('.category-supplier-card-name-word')).toHaveLength(3);
  expect(heading.closest('article')).not.toHaveClass('category-supplier-card--long-name');
 });

});
