-- Run against an isolated disposable database seeded with the synthetic fixture.
begin;
set local role anon;
do $$ begin
  begin perform public.supplier_workspace('load'); raise exception 'Anonymous user was allowed';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000002',true);
do $$ begin
  begin perform public.supplier_workspace('import','[{"source":"unauthorized"}]'); raise exception 'Subscriber was allowed';
  exception when insufficient_privilege then null; end;
  begin select id from supplier_admin.drafts; raise exception 'Direct draft read was allowed';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000003',true);
do $$ begin
  begin perform public.supplier_workspace('load'); raise exception 'Another administrator was allowed';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000001',true);
select public.supplier_workspace('preferences','{"selected":"synthetic","tab":"queue"}');
do $$
declare
  ids jsonb; first_id uuid; second_id uuid; dupe_id uuid; images text[];
  saved jsonb; published jsonb; retry jsonb;
  fields jsonb;
  category constant text := 'BOLSAS, MOCHILAS E MALAS';
begin
  if public.supplier_workspace('load')->'settings'->>'selected'<>'synthetic' then raise exception 'Preferences were lost'; end if;
  ids:=public.supplier_workspace('import',jsonb_build_array(
    jsonb_build_object('nome_loja','Teste um','Instagram_url','https://www.instagram.com/um/','categoria',category,'source','Lista A'),
    jsonb_build_object('nome_loja','Teste dois','Instagram_url','https://www.instagram.com/dois/','categoria',category,'source','Lista B'),
    jsonb_build_object('Instagram_url','https://www.instagram.com/historica/','source','Lista A'),
    jsonb_build_object('Instagram_url','https://www.instagram.com/historica/','source','Lista B')
  ));
  first_id:=(ids->>0)::uuid; second_id:=(ids->>1)::uuid; dupe_id:=(ids->>2)::uuid;
  if jsonb_array_length(public.supplier_workspace('inspect',jsonb_build_object('id',dupe_id))->'matches')<>3 then raise exception 'Expected two catalog and one import match'; end if;
  begin perform public.supplier_workspace('approve',jsonb_build_object('id',dupe_id,'version',0)); raise exception 'Incomplete approved';
  exception when raise_exception then if sqlerrm='Incomplete approved' then raise; end if; end;

  foreach dupe_id in array array[first_id,second_id] loop
    images:=array[dupe_id||'/logo-'||gen_random_uuid()||'.webp',dupe_id||'/mockup-'||gen_random_uuid()||'.webp'];
    insert into storage.objects(bucket_id,name) select 'supplier-draft-images',unnest(images);
    reset role;
    insert into storage.objects(bucket_id,name) select 'supplier-images','workspace/'||unnest(images);
    set local role authenticated;
    fields:=jsonb_build_object('nome_loja','Teste '||dupe_id,'Instagram_url',case when dupe_id=first_id then 'https://www.instagram.com/um/' else 'https://www.instagram.com/dois/' end,
      'categoria',category,'Whatsapp',case when dupe_id=first_id then '00123456789' else '00987654321' end,'Endereco','Rua '||dupe_id,'logo_url',images[1],'mockup_url',images[2]);
    saved:=public.supplier_workspace('save',jsonb_build_object('id',dupe_id,'version',0,'fields',fields));
    if saved->>'status'<>'preparing' then raise exception 'Draft was not prepared'; end if;
    begin perform public.supplier_workspace('save',jsonb_build_object('id',dupe_id,'version',0,'fields',fields || jsonb_build_object('nome_loja','Sobrescrita obsoleta'))); raise exception 'Stale write was allowed';
    exception when sqlstate 'PT409' then null; end;
    if not exists (
      select 1 from jsonb_array_elements(public.supplier_workspace('load')->'drafts') row
      where row->>'id'=dupe_id::text and row->>'nome_loja'=fields->>'nome_loja' and row->>'version'='1'
    ) then raise exception 'The current draft changed after a stale save'; end if;
    perform public.supplier_workspace('approve',jsonb_build_object('id',dupe_id,'version',1));
  end loop;
  reset role;
  insert into public.fornecedores(nome_loja,"Instagram_url",codigo_fornecedor)
    values('Adicionado após aprovação','https://m.instagram.com/UM/?igsh=teste','TESTE-TARDIO');
  set local role authenticated;
  begin
    perform public.supplier_workspace('publication_check',jsonb_build_object('ids',array[first_id],'versions',jsonb_build_object(first_id,2)));
    raise exception 'Late duplicate passed the publication check';
  exception when raise_exception then
    if sqlerrm='Late duplicate passed the publication check' then raise; end if;
  end;
  begin
    perform public.supplier_workspace('publish',jsonb_build_object('ids',array[first_id],'versions',jsonb_build_object(first_id,2)));
    raise exception 'Late duplicate was published';
  exception when raise_exception then
    if sqlerrm='Late duplicate was published' then raise; end if;
  end;
  reset role;
  delete from public.fornecedores where codigo_fornecedor='TESTE-TARDIO';
  set local role authenticated;
  perform public.supplier_workspace('publication_check',jsonb_build_object('ids',array[first_id,second_id],'versions',jsonb_build_object(first_id,2,second_id,2)));
  published:=public.supplier_workspace('publish',jsonb_build_object('ids',array[first_id,second_id],'versions',jsonb_build_object(first_id,2,second_id,2)));
  retry:=public.supplier_workspace('publish',jsonb_build_object('ids',array[first_id,second_id],'versions',jsonb_build_object(first_id,2,second_id,2)));
  if published<>retry or published->0->>'code'<>'F1000' or published->1->>'code'<>'F1001' then raise exception 'Unexpected code or repeated insert: %',published; end if;
  saved:=public.supplier_workspace('edit_catalog',jsonb_build_object(
    'id',1,'expected',jsonb_build_object('nome_loja','Histórica','Whatsapp',null,'Endereco',null,
      'Instagram_url','https://www.instagram.com/historica/','categoria',null),
    'fields',jsonb_build_object('Whatsapp','001122334455')));
  if saved->>'Whatsapp'<>'001122334455' or saved->>'codigo_fornecedor'<>'F999' then raise exception 'Explicit catalog edit failed'; end if;
  begin
    perform public.supplier_workspace('edit_catalog',jsonb_build_object(
      'id',1,'expected',jsonb_build_object('nome_loja','Histórica','Whatsapp',null,'Endereco',null,
      'Instagram_url','https://www.instagram.com/historica/','categoria',null),'fields','{}'::jsonb));
    raise exception 'Stale catalog edit was allowed';
  exception when sqlstate 'PT409' then null; end;
  reset role;
  if (select count(*) from public.fornecedores)<>4 or (select count(*) from public.fornecedores where codigo_fornecedor='F999')<>2 then raise exception 'Existing records changed'; end if;
end $$;
do $$
begin
  if supplier_admin.instagram(' @Perfil.Exemplo ') is distinct from 'perfil.exemplo'
     or supplier_admin.instagram('https://m.instagram.com/PERFIL.Exemplo//?a=1#bio') is distinct from 'perfil.exemplo'
     or supplier_admin.instagram('https://instagram.com/p') is not null
     or supplier_admin.instagram('@loja..teste') is not null
     or supplier_admin.instagram('https://instagram.com.outro.test/perfil') is not null
  then raise exception 'Unexpected Instagram normalization'; end if;
end $$;

set local role authenticated;
do $$
declare
  receipt jsonb; exact_id uuid; coded_id uuid; other_id uuid; exact_matches jsonb;
  batch_a constant uuid := '20000000-0000-4000-8000-000000000001';
  batch_b constant uuid := '20000000-0000-4000-8000-000000000002';
begin
  receipt:=public.supplier_workspace('import',jsonb_build_object('items',jsonb_build_array(
    jsonb_build_object('Instagram_url','https://www.instagram.com/historica/','source','Bolsas.pdf','source_batch',batch_a),
    jsonb_build_object('Instagram_url','https://www.instagram.com/historica/','source','Bolsas.pdf','source_batch',batch_b),
    jsonb_build_object('codigo_fornecedor','f999','source','Outro.pdf','source_batch',batch_b),
    jsonb_build_object('nome_loja','Histórica','source','Outro.pdf','source_batch',batch_b),
    jsonb_build_object('Instagram_url','https://www.instagram.com/sem_correspondencia/','source','Outro.pdf','source_batch',batch_b)
  )));
  if receipt->'totals' is distinct from '{"imported":5,"new":1,"catalog":3,"drafts":2,"between_files":2,"possible":1}'::jsonb
    then raise exception 'Unexpected import totals: %', receipt->'totals'; end if;
  exact_id:=(receipt->'ids'->>0)::uuid;
  coded_id:=(receipt->'ids'->>2)::uuid;
  other_id:=(receipt->'ids'->>4)::uuid;
  if (select count(*) from jsonb_array_elements(public.supplier_workspace('load')->'drafts') as d
      where d->>'id' in (select jsonb_array_elements_text(receipt->'ids')) and d->>'status'='duplicate')<>4
    then raise exception 'Duplicates were not excluded from the working queue'; end if;
  foreach exact_id in array array[exact_id,coded_id] loop
    exact_matches:=public.supplier_workspace('inspect',jsonb_build_object('id',exact_id))->'matches';
    if not exists(select 1 from jsonb_array_elements(exact_matches) m
      where m->>'key' like 'catalog:%' and (m->>'exact')::boolean and m->'record'->>'codigo_fornecedor'='F999')
    then raise exception 'Official match did not carry code and reason'; end if;
    begin
      perform public.supplier_workspace('review',jsonb_build_object('id',exact_id,'version',0,'decision','distinct','matches',exact_matches));
      raise exception 'Exact match bypassed';
    exception when raise_exception then if sqlerrm='Exact match bypassed' then raise; end if; end;
  end loop;
  if public.supplier_workspace('save',jsonb_build_object('id',other_id,'version',0,
     'fields',jsonb_build_object('Instagram_url','https://www.instagram.com/historica/')))->>'status'<>'duplicate'
  then raise exception 'Changing the Instagram did not move the row to duplicates'; end if;
end $$;

rollback;
