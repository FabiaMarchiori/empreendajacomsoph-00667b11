begin;

create function supplier_admin.import_pdf(items jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  result jsonb;
begin
  if not supplier_admin.can_manage() or auth.uid() is null then
    raise exception 'Acesso restrito ao gerenciador.' using errcode='42501';
  end if;
  if octet_length(items::text)>3000000 or jsonb_array_length(items)>2000 then
    raise exception 'Selecione até 2.000 perfis por importação.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(items) item
    where supplier_admin.instagram(item->>'Instagram_url') is null
  ) then raise exception 'O PDF contém um perfil inválido do Instagram.'; end if;

  perform pg_advisory_xact_lock(14743, 1);
  with incoming as materialized (
    select ord, supplier_admin.instagram(item->>'Instagram_url') as handle,
      left(trim(coalesce(item->>'categoria','')),150) as category,
      left(item->>'source',300) as source,
      left(coalesce(item->>'source_location',''),150) as location,
      nullif(item->>'source_batch','')::uuid as batch,
      regexp_replace(lower(trim(left(item->>'source',300))), ' \([0-9]+\)(\.pdf)$', '\1') as file_key
    from jsonb_array_elements(items) with ordinality as input(item,ord)
  ), proposed as materialized (
    select distinct on (file_key, handle) *,
      jsonb_build_array(file_key, handle) as import_key
    from incoming where handle<>'rastrosfemininos'
    order by file_key, handle, ord
  ), existing as materialized (
    select d.*, supplier_admin.instagram(d."Instagram_url") as handle,
      regexp_replace(lower(trim(d.source)), ' \([0-9]+\)(\.pdf)$', '\1') as file_key
    from supplier_admin.drafts d
  ), pending as materialized (
    select p.*, gen_random_uuid() as id, 'https://www.instagram.com/'||handle||'/' as url
    from proposed p
    where not exists (select 1 from existing e where e.file_key=p.file_key and e.handle=p.handle)
      and not exists (select 1 from supplier_admin.events e where e.action='import' and e.detail->'pdf_key'=p.import_key)
  ), candidates as materialized (
    select 'catalog:'||f.id as key, supplier_admin.instagram(f."Instagram_url") as handle,
      'Catálogo oficial'::text as source, null::uuid as batch, null::uuid as draft_id,
      jsonb_build_object('nome_loja',f.nome_loja,'Whatsapp',f."Whatsapp",'Endereco',f."Endereco",
        'Instagram_url',f."Instagram_url",'categoria',f.categoria,'codigo_fornecedor',f.codigo_fornecedor) as record
    from public.fornecedores f
    union all
    select 'draft:'||d.id,d.handle,d.source,d.source_batch,d.id,
      jsonb_build_object('nome_loja',d.nome_loja,'Whatsapp',d."Whatsapp",'Endereco',d."Endereco",
        'Instagram_url',d."Instagram_url",'categoria',d.categoria,'codigo_fornecedor',d.codigo_fornecedor)
    from existing d where d.status not in ('discarded','confirmed','published')
    union all
    select 'draft:'||p.id,p.handle,p.source,p.batch,p.id,
      jsonb_build_object('nome_loja','','Whatsapp','','Endereco','','Instagram_url',p.url,'categoria',p.category,'codigo_fornecedor','')
    from pending p
  ), matches as (
    select p.id,
      jsonb_agg(jsonb_build_object('key',c.key,'exact',true,'fields',jsonb_build_array('Instagram_url'),
        'record',c.record,'source',c.source,'source_batch',c.batch) order by c.key) as list,
      bool_or(c.draft_id is null) as catalog,
      bool_or(c.draft_id is not null) as drafts,
      bool_or(c.batch<>p.batch) as between_files
    from pending p join candidates c on c.handle=p.handle and c.draft_id is distinct from p.id
    group by p.id
  ), classified as materialized (
    select p.*, coalesce(m.list,'[]'::jsonb) as matches, m.catalog,m.drafts,m.between_files
    from pending p left join matches m using(id)
  ), inserted as (
    insert into supplier_admin.drafts(id,status,"Instagram_url",categoria,source,source_location,source_batch)
    select id,case when matches='[]'::jsonb then 'pending' else 'duplicate' end,url,category,source,location,batch
    from classified returning id
  ), audited as (
    insert into supplier_admin.events(draft_id,actor,action,detail)
    select c.id,auth.uid(),'import',jsonb_build_object('source',c.source,'location',c.location,
      'matches',c.matches,'pdf_key',c.import_key)
    from classified c join inserted using(id) returning draft_id
  )
  select jsonb_build_object(
    'ids',coalesce(jsonb_agg(c.id order by c.ord),'[]'::jsonb),
    'totals',jsonb_build_object('imported',count(*),'new',count(*) filter(where c.matches='[]'::jsonb),
      'catalog',count(*) filter(where c.catalog),'drafts',count(*) filter(where c.drafts),
      'between_files',count(*) filter(where c.between_files),'possible',0,
      'skipped',(select count(*) from proposed)-(select count(*) from pending),
      'editorial',(select count(*) from incoming where handle='rastrosfemininos')))
    into result from classified c join audited a on a.draft_id=c.id;
  return result;
end;
$$;
revoke all on function supplier_admin.import_pdf(jsonb) from public, anon, authenticated;
grant execute on function supplier_admin.import_pdf(jsonb) to authenticated;

create or replace function public.supplier_workspace(action text, payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
begin
  if action='import' and jsonb_typeof(payload->'items')='array' then
    if jsonb_array_length(payload->'items')>0 and not exists (
      select 1 from jsonb_array_elements(payload->'items') item
      where coalesce(item->>'source','') !~* '\.pdf$'
        or item ?| array['nome_loja','Whatsapp','Endereco','codigo_fornecedor']
    ) then
      return supplier_admin.import_pdf(payload->'items');
    end if;
  end if;
  return supplier_admin.run(action,payload);
end;
$$;

commit;
