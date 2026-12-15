begin;

alter table public.fornecedores add column categorias_adicionais text[] not null default '{}';
alter table supplier_admin.drafts add column categorias_adicionais text[] not null default '{}';

-- Apply the same plan distinctions as the catalog routes to row reads.
create function public.supplier_catalog_scope() returns integer
language sql stable security definer set search_path='' as $$
  select case
    when public.is_admin() then 2
    when exists (
      select 1 from public.assinaturas a
      where a.user_id=(select auth.uid()) and a.status='ativa'
        and (a.data_expiracao is null or a.data_expiracao>now())
        and lower(a.plano) not like '%bolsas%'
        and lower(a.plano) ~ '(ecossistema|completo|premium|mensal|anual|starter)'
    ) then 2
    when exists (
      select 1 from public.assinaturas a
      where a.user_id=(select auth.uid()) and a.status='ativa'
        and (a.data_expiracao is null or a.data_expiracao>now())
        and lower(a.plano) like '%bolsas%'
    ) then 1
    else 0 end;
$$;
revoke all on function public.supplier_catalog_scope() from public, anon, authenticated;
grant execute on function public.supplier_catalog_scope() to authenticated;

create policy "Catalog suppliers within the subscription scope" on public.fornecedores
as restrictive for select to authenticated using (
  (select public.supplier_catalog_scope())=2
  or ((select public.supplier_catalog_scope())=1 and (
    upper(regexp_replace(categoria,'^[[:space:]]+|[[:space:]]+$','','g')) = 'BOLSAS, MOCHILAS E MALAS'
    or categorias_adicionais @> array['BOLSAS, MOCHILAS E MALAS']::text[]
  ))
);

create function supplier_admin.extra_categories(value jsonb, primary_category text, catalog_only boolean)
returns text[] language plpgsql stable set search_path='' as $$
declare
  result text[];
begin
  if jsonb_typeof(value) is distinct from 'array' then raise exception 'Selecione categorias válidas.'; end if;
  if jsonb_array_length(value)>30 or exists(
    select 1 from jsonb_array_elements(value) item
    where jsonb_typeof(item)<>'string' or length(trim(item#>>'{}')) not between 1 and 150
  ) then raise exception 'Selecione categorias válidas.'; end if;

  with cleaned as (
    select trim(entry.name) as name, entry.ord
    from jsonb_array_elements_text(value) with ordinality as entry(name,ord)
    where lower(trim(entry.name)) is distinct from lower(trim(primary_category))
  ), canonical as (
    select distinct on (lower(cleaned.name)) cleaned.ord,
      (select trim(c.categoria) from public.categorias c where lower(trim(c.categoria))=lower(cleaned.name)
       order by c.categoria limit 1) as registered, cleaned.name
    from cleaned order by lower(cleaned.name), cleaned.ord
  )
  select coalesce(array_agg(case when catalog_only then registered else coalesce(registered,name) end order by ord),'{}')
    into result from canonical;
  if array_position(result,null) is not null then raise exception 'Selecione somente categorias ativas.'; end if;
  return result;
end;
$$;

create function supplier_admin.is_pdf_import(items jsonb) returns boolean
language sql immutable set search_path='' as $$
  select case when jsonb_typeof(items)='array' then jsonb_array_length(items)>0 and not exists (
    select 1 from jsonb_array_elements(items) item
    where coalesce(item->>'source','') !~* '\.pdf$'
      or item ?| array['nome_loja','Whatsapp','Endereco','codigo_fornecedor']
  ) else false end;
$$;

create function supplier_admin.run_categories(action text, payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  result jsonb;
  extra text[];
  old_extra text[];
  selected_draft uuid;
  publish_ids uuid[];
  supplier_id bigint;
  primary_category text;
  import_item jsonb;
begin
  if auth.uid() is null or not supplier_admin.can_manage() then
    raise exception 'Acesso restrito ao gerenciador.' using errcode='42501';
  end if;
  if octet_length(payload::text)>3000000 then raise exception 'Operação excede o tamanho permitido.'; end if;

  if action='edit_catalog' then
    lock table public.fornecedores in share row exclusive mode;
    supplier_id := (payload->>'id')::bigint;
    select f.categorias_adicionais into strict old_extra from public.fornecedores f where f.id=supplier_id;
    if to_jsonb(old_extra) is distinct from payload->'expected'->'categorias_adicionais' then
      raise exception 'As categorias foram alteradas após abrir a edição.' using errcode='PT409';
    end if;
    primary_category := payload->'fields'->>'categoria';
    if coalesce(trim(primary_category),'')='' then raise exception 'Selecione pelo menos uma categoria.'; end if;
    extra := supplier_admin.extra_categories(payload->'fields'->'categorias_adicionais',primary_category,true);
    result := supplier_admin.run(action,payload #- '{expected,categorias_adicionais}');
    update public.fornecedores f set categorias_adicionais=extra where f.id=supplier_id;
    return result || jsonb_build_object('categorias_adicionais',extra);
  end if;

  perform pg_advisory_xact_lock(14743,1);
  if action='save' then
    selected_draft := (payload->>'id')::uuid;
    extra := supplier_admin.extra_categories(payload->'fields'->'categorias_adicionais',payload->'fields'->>'categoria',false);
    result := supplier_admin.run(action,payload);
    update supplier_admin.drafts d set categorias_adicionais=extra where d.id=selected_draft;
    return result || jsonb_build_object('categorias_adicionais',extra);
  elsif action in ('publish','publication_check') then
    -- Only attach memberships on the first publication. Retrying must preserve later catalog edits.
    select array_agg(d.id) into publish_ids from supplier_admin.drafts d
    where d.published_id is null and d.id in (select value::uuid from jsonb_array_elements_text(payload->'ids'));
    perform supplier_admin.extra_categories(to_jsonb(d.categorias_adicionais),d.categoria,true)
      from supplier_admin.drafts d where d.id=any(publish_ids);
    result := supplier_admin.run(action,payload);
    if action='publish' then
      update public.fornecedores f
      set categorias_adicionais=supplier_admin.extra_categories(to_jsonb(d.categorias_adicionais),d.categoria,true)
      from supplier_admin.drafts d where d.id=any(publish_ids) and f.id=d.published_id;
    end if;
    return result;
  elsif action='import' then
    for import_item in select value from jsonb_array_elements(payload->'items') loop
      if import_item ? 'categorias_adicionais' then
        perform supplier_admin.extra_categories(import_item->'categorias_adicionais',import_item->>'categoria',false);
      end if;
    end loop;
    result := case when supplier_admin.is_pdf_import(payload->'items') then supplier_admin.import_pdf(payload->'items')
      else supplier_admin.run(action,payload) end;
    -- Match only newly inserted IDs, so an idempotent PDF retry never overwrites a draft.
    update supplier_admin.drafts d set categorias_adicionais=assoc.categories
    from (
      select distinct on (draft.id) draft.id,
        supplier_admin.extra_categories(i.item->'categorias_adicionais',draft.categoria,false) as categories
      from supplier_admin.drafts draft
      join jsonb_array_elements(payload->'items') with ordinality i(item,ord) on
        draft.source=left(i.item->>'source',300)
        and draft.categoria=left(trim(coalesce(i.item->>'categoria','')),150)
        and draft.source_location=left(coalesce(i.item->>'source_location',''),150)
        and draft."Instagram_url"=coalesce(i.item->>'Instagram_url','')
        and draft.source_batch is not distinct from nullif(i.item->>'source_batch','')::uuid
      where draft.id in (select value::uuid from jsonb_array_elements_text(result->'ids'))
        and i.item ? 'categorias_adicionais'
      order by draft.id, i.ord
    ) assoc where d.id=assoc.id;
    return result;
  end if;
  raise exception 'Operação desconhecida.';
end;
$$;
revoke all on function supplier_admin.extra_categories(jsonb,text,boolean) from public, anon, authenticated;
revoke all on function supplier_admin.is_pdf_import(jsonb) from public, anon, authenticated;
grant execute on function supplier_admin.is_pdf_import(jsonb) to authenticated;
revoke all on function supplier_admin.run_categories(text,jsonb) from public, anon, authenticated;
grant execute on function supplier_admin.run_categories(text,jsonb) to authenticated;

create or replace function public.supplier_workspace(action text, payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
begin
  if action in ('publish','publication_check')
    or (action in ('save','edit_catalog') and payload->'fields' ? 'categorias_adicionais') then
    return supplier_admin.run_categories(action,payload);
  end if;
  if action='import' and jsonb_typeof(payload->'items')='array' then
    if exists(select 1 from jsonb_array_elements(payload->'items') i where i ? 'categorias_adicionais') then
      return supplier_admin.run_categories(action,payload);
    end if;
    if supplier_admin.is_pdf_import(payload->'items') then return supplier_admin.import_pdf(payload->'items'); end if;
  end if;
  return supplier_admin.run(action,payload);
end;
$$;

commit;
