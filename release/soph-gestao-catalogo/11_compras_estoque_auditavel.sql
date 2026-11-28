-- Soph Gestão 2.0 — Compras e ajustes rastreáveis, SEM alterar dados existentes.
-- SQL aditivo, nenhuma política/rotina do ERP antigo é substituída.
begin;

create table if not exists soph_catalogo_privado.movimentacoes_estoque (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null,
  produto_id uuid not null,
  origem text not null check (origem in ('compra','ajuste')),
  compra_id uuid,
  quantidade_anterior integer not null check (quantidade_anterior >= 0),
  quantidade_posterior integer not null check (quantidade_posterior >= 0),
  variacao integer not null check (variacao <> 0),
  motivo text not null check (char_length(btrim(motivo)) between 5 and 250),
  issuer text not null,
  usuario_id uuid not null,
  registrado_em timestamptz not null default now(),
  constraint soph_movimentacoes_consistencia check (quantidade_posterior-quantidade_anterior=variacao),
  constraint soph_movimentacoes_compra check (
    (origem='compra' and compra_id is not null and variacao>0)
    or (origem='ajuste' and compra_id is null))
);
create index if not exists soph_movimentos_empresa_registro
  on soph_catalogo_privado.movimentacoes_estoque(empresa_id,registrado_em desc,id desc);
create index if not exists soph_movimentos_produto
  on soph_catalogo_privado.movimentacoes_estoque(empresa_id,produto_id,registrado_em desc);
alter table soph_catalogo_privado.movimentacoes_estoque enable row level security;

grant select (id,empresa_id,fornecedor_id,data_compra,forma_pagamento,valor_total,observacao,status,created_at),
      insert (empresa_id,fornecedor_id,data_compra,forma_pagamento,valor_total,observacao,status)
  on public.estoque_compras to soph_catalogo_backend;
grant select (id,empresa_id,compra_id,produto_id,quantidade,valor_unitario,valor_total_item),
      insert (empresa_id,compra_id,produto_id,quantidade,valor_unitario,valor_total_item)
  on public.estoque_compra_itens to soph_catalogo_backend;
grant insert (fornecedor_id,compra_id) on public.financeiro to soph_catalogo_backend;
grant update (custo) on public.produtos to soph_catalogo_backend;

create policy soph_compras_read_base on public.estoque_compras for select to soph_catalogo_backend using (true);
create policy soph_compras_write_base on public.estoque_compras for insert to soph_catalogo_backend with check (true);
create policy soph_compras_empresa on public.estoque_compras as restrictive for all to soph_catalogo_backend
 using (exists (select 1 from soph_catalogo_privado.vinculos v where v.empresa_id=estoque_compras.empresa_id))
 with check (exists (select 1 from soph_catalogo_privado.vinculos v where v.empresa_id=estoque_compras.empresa_id));

create policy soph_compra_itens_read_base on public.estoque_compra_itens for select to soph_catalogo_backend using (true);
create policy soph_compra_itens_write_base on public.estoque_compra_itens for insert to soph_catalogo_backend with check (true);
create policy soph_compra_itens_empresa on public.estoque_compra_itens as restrictive for all to soph_catalogo_backend
 using (exists (select 1 from public.estoque_compras c where c.id=estoque_compra_itens.compra_id and c.empresa_id=estoque_compra_itens.empresa_id))
 with check (exists (
   select 1 from public.estoque_compras c
   join public.produtos p on p.id=estoque_compra_itens.produto_id and p.empresa_id=c.empresa_id
   where c.id=estoque_compra_itens.compra_id and c.empresa_id=estoque_compra_itens.empresa_id));

grant select (id,empresa_id,produto_id,origem,compra_id,quantidade_anterior,quantidade_posterior,variacao,motivo,registrado_em),
      insert (empresa_id,produto_id,origem,compra_id,quantidade_anterior,quantidade_posterior,variacao,motivo,issuer,usuario_id)
  on soph_catalogo_privado.movimentacoes_estoque to soph_catalogo_backend;
create policy soph_movimentos_read_base on soph_catalogo_privado.movimentacoes_estoque
 for select to soph_catalogo_backend using (true);
create policy soph_movimentos_write_base on soph_catalogo_privado.movimentacoes_estoque
 for insert to soph_catalogo_backend with check (true);
create policy soph_movimentos_empresa on soph_catalogo_privado.movimentacoes_estoque
 as restrictive for all to soph_catalogo_backend
 using (exists (
  select 1 from soph_catalogo_privado.vinculos v
  where v.empresa_id=movimentacoes_estoque.empresa_id))
 with check (
  issuer=current_setting('soph.issuer',true)
  and usuario_id::text=current_setting('soph.subject',true)
  and exists (
   select 1 from soph_catalogo_privado.vinculos v
   where v.empresa_id=movimentacoes_estoque.empresa_id)
  and exists (
   select 1 from public.produtos p
   where p.id=movimentacoes_estoque.produto_id
     and p.empresa_id=movimentacoes_estoque.empresa_id)
 );

do $assert$
begin
 if has_table_privilege('soph_catalogo_transport','public.estoque_compras','SELECT')
    or has_table_privilege('soph_catalogo_transport','soph_catalogo_privado.movimentacoes_estoque','INSERT')
 then raise exception 'Unrestricted transport grants forbidden'; end if;
 if not (select relrowsecurity from pg_class where oid='soph_catalogo_privado.movimentacoes_estoque'::regclass)
 then raise exception 'Stock movements must have RLS'; end if;
end $assert$;
commit;
