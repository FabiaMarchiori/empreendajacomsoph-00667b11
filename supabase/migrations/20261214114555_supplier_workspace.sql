begin;
create schema if not exists supplier_admin;
revoke all on schema supplier_admin from public, anon, authenticated;
grant usage on schema supplier_admin to authenticated;

create function supplier_admin.can_manage() returns boolean language sql stable
security definer set search_path = '' as $$
  select coalesce(
    public.is_admin() and exists (
      select 1 from auth.users u where u.id = (select auth.uid())
        and lower(u.email) = 'fasilva73@hotmail.com' and u.email_confirmed_at is not null
    ), false);
$$;
revoke all on function supplier_admin.can_manage() from public, anon, authenticated;
grant execute on function supplier_admin.can_manage() to authenticated;

create table supplier_admin.drafts (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'pending' check (status in ('pending','preparing','incomplete','duplicate','confirmed','approved','published','discarded')),
  version integer not null default 0,
  nome_loja text not null default '', "Whatsapp" text not null default '', "Endereco" text not null default '',
  "Instagram_url" text not null default '', categoria text not null default '',
  logo_url text not null default '', mockup_url text not null default '', codigo_fornecedor text not null default '',
  website text not null default '', source text not null default '', source_location text not null default '', source_batch uuid,
  source_notes text not null default '', exception_reason text not null default '',
  reviewed jsonb not null default '[]',
  created_at timestamptz not null default now(), approved_at timestamptz, published_at timestamptz,
  published_id bigint unique references public.fornecedores(id) on delete set null
);
create table supplier_admin.events (
  id bigint generated always as identity primary key,
  draft_id uuid references supplier_admin.drafts(id),
  actor uuid not null,
  action text not null,
  detail jsonb not null,
  created_at timestamptz not null default now()
);
create index on supplier_admin.events(draft_id, id desc);
create table supplier_admin.preferences (
  user_id uuid primary key,
  settings jsonb not null
);
alter table supplier_admin.drafts enable row level security;
alter table supplier_admin.events enable row level security;
alter table supplier_admin.preferences enable row level security;
revoke all on all tables in schema supplier_admin from public, anon, authenticated;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('supplier-draft-images','supplier-draft-images',false,12582912,array['image/webp']);
create policy "Supplier workspace owner can read draft images" on storage.objects
for select to authenticated using (bucket_id='supplier-draft-images' and (select supplier_admin.can_manage()));
create policy "Supplier workspace owner can insert draft images" on storage.objects
for insert to authenticated with check (
  bucket_id='supplier-draft-images' and (select supplier_admin.can_manage())
  and name ~ '^[0-9a-f-]{36}/(logo|mockup)-[0-9a-f-]{36}\.webp$'
);

-- Only the workspace account can manage the reserved publication prefix.
-- Authenticated reads allow successful retries after an upload was already committed.
create policy "Supplier workspace owner can verify published images" on storage.objects
for select to authenticated using (
  bucket_id='supplier-images' and starts_with(name,'workspace/') and (select supplier_admin.can_manage())
);
create policy "Supplier workspace restricts published image inserts" on storage.objects
as restrictive for insert to authenticated with check (
  bucket_id<>'supplier-images' or not starts_with(name,'workspace/') or (select supplier_admin.can_manage())
);
create policy "Supplier workspace restricts published image updates" on storage.objects
as restrictive for update to authenticated
using (bucket_id<>'supplier-images' or not starts_with(name,'workspace/') or (select supplier_admin.can_manage()))
with check (bucket_id<>'supplier-images' or not starts_with(name,'workspace/') or (select supplier_admin.can_manage()));
create policy "Supplier workspace restricts published image deletes" on storage.objects
as restrictive for delete to authenticated
using (bucket_id<>'supplier-images' or not starts_with(name,'workspace/') or (select supplier_admin.can_manage()));

create function supplier_admin.instagram(value text) returns text language sql immutable
set search_path = '' as $$
  with normalized as (
    select coalesce(
      (regexp_match(lower(trim(value)), '^(?:https?://)?(?:(?:www|m)\.)?instagram\.com/([a-z0-9_.]+)/*(?:[?#].*)?$'))[1],
      regexp_replace(lower(trim(value)), '^@', '')
    ) as handle
  )
  select handle from normalized
  where handle ~ '^[a-z0-9_](?:[a-z0-9_.]{0,28}[a-z0-9_])?$'
    and position('..' in handle)=0
    and handle not in ('accounts','about','api','challenge','developer','direct','directory','explore','legal','p','reel','reels','share','stories','tv','web');
$$;
create function supplier_admin.phone(value text) returns text language sql immutable
set search_path = '' as $$
  select regexp_replace(regexp_replace(value,'[^0-9]','','g'),'^55([0-9]{10,11})$','\1');
$$;
create function supplier_admin.similar_name(a text, b text) returns boolean language sql immutable
set search_path = '' as $$
  with keys as (
    select regexp_replace(translate(lower(a),'áàãâéêíóôõúüç','aaaaeeiooouuc'),'[^a-z0-9]','','g') as x,
           regexp_replace(translate(lower(b),'áàãâéêíóôõúüç','aaaaeeiooouuc'),'[^a-z0-9]','','g') as y
  )
  select coalesce(x=y and length(x)>1 or least(length(x),length(y))>=7
    and (left(x,length(y))=y or left(y,length(x))=x),false) from keys;
$$;
create function supplier_admin.matches(d supplier_admin.drafts) returns jsonb language sql stable
set search_path = '' as $$
  with candidates as (
    select 'catalog:'||id as key, 'Catálogo oficial'::text as source, null::uuid as source_batch,
      jsonb_build_object('nome_loja',nome_loja,'Whatsapp',"Whatsapp",'Endereco',"Endereco",'Instagram_url',"Instagram_url",'categoria',categoria,'codigo_fornecedor',codigo_fornecedor) as record
    from public.fornecedores where id is distinct from d.published_id
    union all
    select 'draft:'||id, source, source_batch, jsonb_build_object('nome_loja',nome_loja,'Whatsapp',"Whatsapp",'Endereco',"Endereco",'Instagram_url',"Instagram_url",'categoria',categoria,'codigo_fornecedor',codigo_fornecedor)
    from supplier_admin.drafts where id<>d.id and status not in ('discarded','confirmed','published')
  ), hits as (
    select *, array_remove(array[
      case when supplier_admin.instagram(d."Instagram_url")=supplier_admin.instagram(record->>'Instagram_url') then 'Instagram_url' end,
      case when length(supplier_admin.phone(d."Whatsapp"))>=10 and supplier_admin.phone(d."Whatsapp")=supplier_admin.phone(record->>'Whatsapp') then 'Whatsapp' end,
      case when supplier_admin.similar_name(d.nome_loja,record->>'nome_loja') then 'nome_loja' end,
      case when supplier_admin.similar_name(d."Endereco",record->>'Endereco') then 'Endereco' end,
      case when upper(trim(d.codigo_fornecedor))=upper(trim(record->>'codigo_fornecedor')) and trim(d.codigo_fornecedor)<>'' then 'codigo_fornecedor' end
    ],null) as fields from candidates
  )
  select coalesce(jsonb_agg(jsonb_build_object('key',key,'exact',fields && array['Instagram_url','codigo_fornecedor'],'fields',fields,'record',record,'source',source,'source_batch',source_batch) order by key),'[]')
  from hits where cardinality(fields)>0;
$$;

create function supplier_admin.restore_bags(items jsonb, check_only boolean) returns jsonb
language plpgsql set search_path = '' as $$
declare
  item jsonb;
  d supplier_admin.drafts;
  target_id uuid;
  batch_id uuid := gen_random_uuid();
  handle text;
  prior_handles text[] := '{}';
  new_ids uuid[] := '{}';
  all_ids uuid[] := '{}';
  candidate_list jsonb;
  kind text;
  image_path text;
  already integer := 0;
  queued integer := 0;
  duplicates integer := 0;
  catalog_matches integer := 0;
  possible_matches integer := 0;
begin
  if jsonb_typeof(items) is distinct from 'array' then raise exception 'Arquivo de rascunhos inválido.'; end if;
  if jsonb_array_length(items) not between 1 and 200 then raise exception 'Transfira de 1 a 200 rascunhos de Bolsas por vez.'; end if;
  perform pg_advisory_xact_lock(14743, 1);
  for item in select value from jsonb_array_elements(items) loop
    handle := supplier_admin.instagram(item->>'Instagram_url');
    if handle is null or coalesce(trim(item->>'source'), '') !~* '^lista[- _]+bolsas[- _]+rf( \([0-9]+\))?\.pdf$' then
      raise exception 'Há um perfil inválido ou fora do lote de Bolsas.';
    end if;
    if handle = 'rastrosfemininos' then continue; end if;
    target_id := (item->>'id')::uuid;
    if target_id is null or target_id=any(all_ids) or handle=any(prior_handles) then
      raise exception 'O arquivo contém rascunhos inválidos ou repetidos.';
    end if;
    all_ids := array_append(all_ids,target_id);
    prior_handles := array_append(prior_handles,handle);
    if exists(select 1 from supplier_admin.drafts where id=target_id) then
      if not exists(select 1 from supplier_admin.events e where e.draft_id=target_id and e.action='restore_bags') then
        raise exception 'Um identificador do arquivo já pertence a outro rascunho. Nenhum cadastro foi sobrescrito.' using errcode='PT409';
      end if;
      already := already+1;
      continue;
    end if;
    new_ids := array_append(new_ids,target_id);
    foreach kind in array array['logo','mockup'] loop
      image_path := coalesce(item->>(kind||'_url'),'');
      if image_path='' then continue; end if;
      if image_path !~ ('^'||target_id::text||'/'||kind||'-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.webp$') then
        raise exception 'Uma referência de imagem não pertence ao rascunho.';
      end if;
      if not check_only and not exists(select 1 from storage.objects where bucket_id='supplier-draft-images' and name=image_path) then
        raise exception 'Uma das imagens ainda não está disponível no Storage privado.';
      end if;
    end loop;
    if check_only then continue; end if;
    insert into supplier_admin.drafts(id,nome_loja,"Whatsapp","Endereco","Instagram_url",categoria,codigo_fornecedor,
      logo_url,mockup_url,website,source,source_location,source_notes,exception_reason,source_batch)
    values(target_id,coalesce(item->>'nome_loja',''),coalesce(item->>'Whatsapp',''),coalesce(item->>'Endereco',''),
      'https://www.instagram.com/'||handle||'/',coalesce(item->>'categoria',''),coalesce(item->>'codigo_fornecedor',''),
      coalesce(item->>'logo_url',''),coalesce(item->>'mockup_url',''),coalesce(item->>'website',''),item->>'source',
      coalesce(item->>'source_location',''),coalesce(item->>'source_notes',''),coalesce(item->>'exception_reason',''),batch_id);
  end loop;
  if not check_only then
    foreach target_id in array new_ids loop
      select * into strict d from supplier_admin.drafts where id=target_id;
      candidate_list := supplier_admin.matches(d);
      if exists(select 1 from jsonb_array_elements(candidate_list) m where (m->>'exact')::boolean) then
        update supplier_admin.drafts set status='duplicate' where id=d.id;
        duplicates := duplicates+1;
        if exists(select 1 from jsonb_array_elements(candidate_list) m where (m->>'exact')::boolean and m->>'key' like 'catalog:%') then
          catalog_matches := catalog_matches+1;
        end if;
      else
        queued := queued+1;
        if candidate_list<>'[]' then possible_matches := possible_matches+1; end if;
      end if;
      insert into supplier_admin.events(draft_id,actor,action,detail)
      values(d.id,auth.uid(),'restore_bags',jsonb_build_object('matches',candidate_list));
    end loop;
  end if;
  return jsonb_build_object('ids',new_ids,'already',already,'queued',queued,'duplicates',duplicates,'catalog',catalog_matches,'possible',possible_matches);
end; $$;

create function supplier_admin.run(action text, payload jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  d supplier_admin.drafts;
  before_row jsonb;
  after_row jsonb;
  item jsonb;
  result jsonb := '[]';
  ids uuid[];
  draft_id uuid;
  catalog_id bigint;
  candidate_list jsonb;
  code_num bigint;
  generated_code text;
  next_status text;
  import_items jsonb;
  import_totals jsonb;
  catalog_base constant text := 'https://ospnuclymrxjoqwyolfn.supabase.co/storage/v1/object/public/supplier-images/';
begin
  if not supplier_admin.can_manage() or auth.uid() is null then
    raise exception 'Acesso restrito ao gerenciador.' using errcode='42501';
  end if;
  if octet_length(payload::text)>3000000 then raise exception 'Operação excede o tamanho permitido.'; end if;
  if action='edit_catalog' then
    lock table public.fornecedores in share row exclusive mode;
    catalog_id:=(payload->>'id')::bigint;
    select jsonb_build_object('nome_loja',f.nome_loja,'Whatsapp',f."Whatsapp",'Endereco',f."Endereco",
      'Instagram_url',f."Instagram_url",'categoria',f.categoria) into strict before_row
      from public.fornecedores f where f.id=catalog_id;
    if before_row is distinct from payload->'expected' then
      raise exception 'O fornecedor mudou após abrir a edição.' using errcode='PT409';
    end if;
    item:=before_row || (payload->'fields');
    if coalesce(trim(item->>'nome_loja'),'')='' then raise exception 'Informe o nome da loja.'; end if;
    if item->>'categoria' is distinct from before_row->>'categoria'
      and not exists(select 1 from public.categorias c where trim(c.categoria)=item->>'categoria') then
      raise exception 'Selecione uma categoria ativa.';
    end if;
    if item->>'Instagram_url' is distinct from before_row->>'Instagram_url' and coalesce(item->>'Instagram_url','')<>'' then
      if supplier_admin.instagram(item->>'Instagram_url') is null or item->>'Instagram_url'<>'https://www.instagram.com/'||supplier_admin.instagram(item->>'Instagram_url')||'/' then
        raise exception 'Informe um perfil válido do Instagram.';
      end if;
      if exists(select 1 from public.fornecedores f where f.id<>catalog_id and
        supplier_admin.instagram(f."Instagram_url")=supplier_admin.instagram(item->>'Instagram_url')) then
        raise exception 'Este Instagram já está associado a outro registro. Revise em Duplicados.';
      end if;
    end if;
    update public.fornecedores f set nome_loja=left(trim(item->>'nome_loja'),240), "Whatsapp"=left(nullif(trim(item->>'Whatsapp'),''),40),
      "Endereco"=left(nullif(trim(item->>'Endereco'),''),600), "Instagram_url"=left(nullif(trim(item->>'Instagram_url'),''),150),
      categoria=left(item->>'categoria',150)
      where f.id=catalog_id returning to_jsonb(f) into after_row;
    insert into supplier_admin.events(draft_id,actor,action,detail) values(null,auth.uid(),action,
      jsonb_build_object('catalog_id',catalog_id,'before',before_row,'after',after_row));
    return after_row;
  elsif action='load' then
    return jsonb_build_object(
      'drafts',(select coalesce(jsonb_agg(to_jsonb(x) order by created_at desc,id),'[]') from supplier_admin.drafts x),
      'settings',(select settings from supplier_admin.preferences where user_id=auth.uid()),
      'categories',(select coalesce(jsonb_agg(distinct trim(categoria)),'[]') from public.categorias where trim(categoria)<>'')
    );
  elsif action='preferences' then
    if octet_length(payload::text)>5000 then raise exception 'Preferências inválidas.'; end if;
    insert into supplier_admin.preferences values (auth.uid(),payload)
      on conflict(user_id) do update set settings=excluded.settings;
    return '{}'::jsonb;
  elsif action in ('restore_bags_check','restore_bags') then
    return supplier_admin.restore_bags(payload->'items',action='restore_bags_check');
  elsif action='import' then
    import_items:=case when jsonb_typeof(payload)='object' then payload->'items' else payload end;
    if jsonb_typeof(import_items) is distinct from 'array' then raise exception 'Lista de importação inválida.'; end if;
    if jsonb_array_length(import_items)>2000 then raise exception 'Importe até 2.000 cadastros por vez.'; end if;
    perform pg_advisory_xact_lock(14743, 1);
    for item in select value from jsonb_array_elements(import_items) loop
      if coalesce(item->>'Instagram_url','')<>'' and (
        supplier_admin.instagram(item->>'Instagram_url') is null or
        item->>'Instagram_url' <> 'https://www.instagram.com/'||supplier_admin.instagram(item->>'Instagram_url')||'/'
      ) then raise exception 'Instagram inválido.'; end if;
      insert into supplier_admin.drafts (nome_loja,"Whatsapp","Endereco","Instagram_url",categoria,codigo_fornecedor,source,source_location,source_batch)
      values (left(trim(coalesce(item->>'nome_loja','')),240),left(trim(coalesce(item->>'Whatsapp','')),40),
        left(trim(coalesce(item->>'Endereco','')),600),coalesce(item->>'Instagram_url',''),
        left(trim(coalesce(item->>'categoria','')),150),left(coalesce(item->>'codigo_fornecedor',''),40),
        left(coalesce(item->>'source','Manual'),300),left(coalesce(item->>'source_location',''),150),nullif(item->>'source_batch','')::uuid) returning * into d;
      result := result || to_jsonb(d.id);
    end loop;
    foreach draft_id in array array(select jsonb_array_elements_text(result)::uuid) loop
      select * into d from supplier_admin.drafts where id=draft_id;
      candidate_list:=supplier_admin.matches(d);
      if candidate_list<>'[]' then update supplier_admin.drafts set status='duplicate' where id=d.id; end if;
      insert into supplier_admin.events(draft_id,actor,action,detail) values(d.id,auth.uid(),'import',jsonb_build_object('source',d.source,'location',d.source_location,'matches',candidate_list));
    end loop;
    if jsonb_typeof(payload)='object' then
      with per_draft as (
        select imported.id, e.detail->'matches' as matches,
          exists(select 1 from jsonb_array_elements(e.detail->'matches') m
            where (m->>'exact')::boolean and m->>'key' like 'catalog:%') as catalog,
          exists(select 1 from jsonb_array_elements(e.detail->'matches') m
            where (m->>'exact')::boolean and m->>'key' like 'draft:%') as drafts,
          exists(select 1 from jsonb_array_elements(e.detail->'matches') m
            where (m->>'exact')::boolean and m->>'key' like 'draft:%'
              and imported.source_batch::text<>m->>'source_batch') as between_files
        from supplier_admin.drafts imported
        join supplier_admin.events e on e.draft_id=imported.id and e.action='import'
        where imported.id in (select value::uuid from jsonb_array_elements_text(result))
      )
      select jsonb_build_object(
        'imported',count(*),'new',count(*) filter (where matches='[]'),
        'catalog',count(*) filter (where catalog),'drafts',count(*) filter (where drafts),
        'between_files',count(*) filter (where between_files),
        'possible',count(*) filter (where matches<>'[]' and not (catalog or drafts))
      ) into import_totals from per_draft;
      return jsonb_build_object('ids',result,'totals',import_totals);
    end if;
    return result;
  elsif action in ('publish','publication_check') then
    ids := array(select value::uuid from jsonb_array_elements_text(payload->'ids') with ordinality group by value order by min(ordinality));
    if cardinality(ids) not between 1 and 100 then raise exception 'Selecione de 1 a 100 fornecedores.'; end if;
    perform pg_advisory_xact_lock(14743, 1);
    lock table public.fornecedores in share row exclusive mode;
    select coalesce(max(substring(codigo_fornecedor from 2)::bigint),0) into code_num
      from public.fornecedores where codigo_fornecedor ~ '^F[0-9]{1,16}$';
    foreach draft_id in array ids loop
      select * into strict d from supplier_admin.drafts where id=draft_id for update;
      if d.status='published' and d.published_id is not null then
        result:=result||jsonb_build_object('id',d.published_id,'code',d.codigo_fornecedor);
        continue;
      end if;
      if d.version is distinct from (payload->'versions'->>d.id::text)::integer then
        raise exception 'Um cadastro mudou após a confirmação. Confira a fila antes de publicar.' using errcode='PT409';
      end if;
      if d.status<>'approved' or not exists(select 1 from public.categorias c where trim(c.categoria)=d.categoria) then
        raise exception 'Somente cadastros aprovados em categorias existentes podem ser publicados.';
      end if;
      candidate_list:=supplier_admin.matches(d);
      if exists(select 1 from jsonb_array_elements(candidate_list) m
        where not (d.reviewed @> jsonb_build_array(m)) or (m->>'exact')::boolean)
      then raise exception 'Há duplicidades exatas ou não revisadas. Confira a aba Duplicados.'; end if;
      if d.nome_loja='' or d."Instagram_url"='' or d.logo_url='' or d.mockup_url=''
        or ((d."Whatsapp"='' or d."Endereco"='') and d.exception_reason='')
      then raise exception 'Há campos obrigatórios pendentes.'; end if;
      if action='publication_check' then continue; end if;
      if not exists(select 1 from storage.objects where bucket_id='supplier-images' and name='workspace/'||d.logo_url)
        or not exists(select 1 from storage.objects where bucket_id='supplier-images' and name='workspace/'||d.mockup_url)
      then raise exception 'As imagens definitivas ainda não foram copiadas.'; end if;
      code_num:=greatest(code_num+1,nextval('public.fornecedores_codigo_seq'));
      perform setval('public.fornecedores_codigo_seq',code_num);
      generated_code:='F'||lpad(code_num::text,greatest(3,length(code_num::text)),'0');
      insert into public.fornecedores(nome_loja,"Whatsapp","Endereco","Instagram_url",categoria,logo_url,mockup_url,codigo_fornecedor)
        values(d.nome_loja,nullif(d."Whatsapp",''),nullif(d."Endereco",''),d."Instagram_url",d.categoria,
          catalog_base||'workspace/'||d.logo_url,catalog_base||'workspace/'||d.mockup_url,generated_code)
        returning id into catalog_id;
      update supplier_admin.drafts set status='published', published_at=now(), published_id=catalog_id,
        codigo_fornecedor=generated_code, version=version+1 where id=d.id;
      insert into supplier_admin.events(draft_id,actor,action,detail)
        values(d.id,auth.uid(),'publish',jsonb_build_object('catalog_id',catalog_id,'code',generated_code));
      result:=result||jsonb_build_object('id',catalog_id,'code',generated_code);
    end loop;
    return result;
  end if;

  if action in ('save','approve','discard','review','update_catalog') then
    perform pg_advisory_xact_lock(14743, 1);
  end if;
  select * into strict d from supplier_admin.drafts where id=(payload->>'id')::uuid for update;
  candidate_list:=supplier_admin.matches(d);
  if action='inspect' then
    return jsonb_build_object('matches',candidate_list,'history',(select coalesce(jsonb_agg(to_jsonb(e) order by id desc),'[]')
      from (select h.action,h.detail,h.created_at,h.id from supplier_admin.events h where h.draft_id=d.id order by h.id desc limit 40) e));
  end if;
  if d.version is distinct from (payload->>'version')::integer then
    raise exception 'O rascunho foi atualizado em outra sessão.' using errcode='PT409';
  end if;
  if d.status in ('published','discarded') then raise exception 'Cadastro já encerrado.'; end if;
  before_row:=to_jsonb(d);
  if action='save' then
    item:=payload->'fields';
    d.nome_loja:=left(trim(coalesce(item->>'nome_loja','')),240);
    d."Whatsapp":=left(trim(coalesce(item->>'Whatsapp','')),40);
    d."Endereco":=left(trim(coalesce(item->>'Endereco','')),600);
    d."Instagram_url":=left(trim(coalesce(item->>'Instagram_url','')),150);
    d.categoria:=left(trim(coalesce(item->>'categoria','')),150);
    d.codigo_fornecedor:=left(trim(coalesce(item->>'codigo_fornecedor','')),40);
    d.website:=left(trim(coalesce(item->>'website','')),500);
    d.source_notes:=left(trim(coalesce(item->>'source_notes','')),4000);
    d.exception_reason:=left(trim(coalesce(item->>'exception_reason','')),1000);
    d.logo_url:=coalesce(item->>'logo_url','');
    d.mockup_url:=coalesce(item->>'mockup_url','');
    if d."Instagram_url"<>'' and (supplier_admin.instagram(d."Instagram_url") is null
      or d."Instagram_url"<>'https://www.instagram.com/'||supplier_admin.instagram(d."Instagram_url")||'/') then
      raise exception 'Informe um perfil válido do Instagram.';
    end if;
    if (d.logo_url<>'' and split_part(d.logo_url,'/',2) not like 'logo-%')
      or (d.mockup_url<>'' and split_part(d.mockup_url,'/',2) not like 'mockup-%') then
      raise exception 'Tipo de imagem inválido para este campo.';
    end if;
    for item in select value from jsonb_array_elements(jsonb_build_array(d.logo_url,d.mockup_url)) loop
      if item#>>'{}'<>'' and (split_part(item#>>'{}','/',1)<>d.id::text or not exists(
        select 1 from storage.objects where bucket_id='supplier-draft-images' and name=item#>>'{}'
      )) then raise exception 'Imagem privada inválida.'; end if;
    end loop;
    if before_row->>'Instagram_url'<>d."Instagram_url" or before_row->>'Whatsapp'<>d."Whatsapp" or before_row->>'Endereco'<>d."Endereco"
      or before_row->>'nome_loja'<>d.nome_loja or before_row->>'codigo_fornecedor'<>d.codigo_fornecedor then d.reviewed:='[]'; end if;
    candidate_list:=supplier_admin.matches(d);
    d.approved_at:=null;
    next_status:=case
      when not (d.reviewed @> candidate_list) or exists(select 1 from jsonb_array_elements(candidate_list) m where (m->>'exact')::boolean) then 'duplicate'
      when d.nome_loja='' or d."Instagram_url"='' or d.categoria='' or d.logo_url='' or d.mockup_url=''
        or ((d."Whatsapp"='' or d."Endereco"='') and d.exception_reason='') then 'incomplete'
      else 'preparing' end;
  elsif action='approve' then
    if not (d.reviewed @> candidate_list) or exists(select 1 from jsonb_array_elements(candidate_list) m
      where (m->>'exact')::boolean)
      or d.nome_loja='' or d."Instagram_url"='' or d.categoria='' or d.logo_url='' or d.mockup_url=''
      or ((d."Whatsapp"='' or d."Endereco"='') and d.exception_reason='') then
      raise exception 'Revise as duplicidades e os dados pendentes antes de aprovar.';
    end if;
    d.approved_at:=now(); next_status:='approved';
  elsif action='review' then
    case payload->>'decision'
      when 'distinct' then
        if exists(select 1 from jsonb_array_elements(candidate_list) m where (m->>'exact')::boolean)
        then raise exception 'Instagram ou código idêntico. Corrija o dado ou confirme a duplicidade.'; end if;
        if payload->'matches' is distinct from candidate_list then raise exception 'As correspondências mudaram. Revise as novas informações.'; end if;
        d.reviewed:=candidate_list; next_status:='preparing';
      when 'confirmed' then next_status:='confirmed';
      when 'existing' then next_status:='confirmed';
      when 'later' then next_status:='duplicate';
      else raise exception 'Decisão inválida.';
    end case;
  elsif action='update_catalog' then
    catalog_id:=(payload->>'catalog_id')::bigint;
    lock table public.fornecedores in share row exclusive mode;
    select m into item from jsonb_array_elements(supplier_admin.matches(d)) m where m->>'key'='catalog:'||catalog_id;
    if item is null or item->'record' is distinct from payload->'expected' then
      raise exception 'O registro oficial mudou. Confira os dados novamente.';
    end if;
    if not (payload->'fields' ?| array['nome_loja','Whatsapp','Endereco']) then raise exception 'Selecione os campos para atualizar.'; end if;
    update public.fornecedores set
      nome_loja=case when payload->'fields' ? 'nome_loja' then coalesce(nullif(d.nome_loja,''),nome_loja) else nome_loja end,
      "Whatsapp"=case when payload->'fields' ? 'Whatsapp' then coalesce(nullif(d."Whatsapp",''),"Whatsapp") else "Whatsapp" end,
      "Endereco"=case when payload->'fields' ? 'Endereco' then coalesce(nullif(d."Endereco",''),"Endereco") else "Endereco" end
      where id=catalog_id returning to_jsonb(fornecedores) into after_row;
    next_status:='confirmed';
  elsif action='discard' then next_status:='discarded';
  else raise exception 'Operação desconhecida.';
  end if;

  update supplier_admin.drafts set status=next_status, version=d.version+1,
    nome_loja=d.nome_loja, "Whatsapp"=d."Whatsapp","Endereco"=d."Endereco","Instagram_url"=d."Instagram_url",
    categoria=d.categoria,logo_url=d.logo_url,mockup_url=d.mockup_url,codigo_fornecedor=d.codigo_fornecedor,
    website=d.website,source_notes=d.source_notes,exception_reason=d.exception_reason,reviewed=d.reviewed,approved_at=d.approved_at
    where id=d.id returning * into d;
  insert into supplier_admin.events(draft_id,actor,action,detail) values(d.id,auth.uid(),action,
    jsonb_strip_nulls(jsonb_build_object('before',before_row,'after',to_jsonb(d),'matches',candidate_list,
      'decision',payload->>'decision','catalog_before',item->'record','catalog_after',after_row)));
  return to_jsonb(d);
end $$;

revoke all on all functions in schema supplier_admin from public, anon, authenticated;
grant execute on function supplier_admin.can_manage() to authenticated;
grant execute on function supplier_admin.run(text,jsonb) to authenticated;
create function public.supplier_workspace(action text, payload jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path = '' as $$
  select supplier_admin.run(action,payload);
$$;
revoke all on function public.supplier_workspace(text,jsonb) from public, anon, authenticated;
grant execute on function public.supplier_workspace(text,jsonb) to authenticated;
commit;
