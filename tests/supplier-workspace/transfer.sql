-- Exercise transfers on the same disposable database as workspace.sql.
begin;
set local role authenticated;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000003',true);
do $$ begin
  begin perform public.supplier_workspace('restore_bags_check','{"items":[]}'); raise exception 'Another admin accessed transfer';
  exception when insufficient_privilege then null; end;
  begin
    insert into storage.objects(bucket_id,name) values('supplier-images','workspace/reserved.webp');
    raise exception 'Another admin accessed the reserved prefix';
  exception when insufficient_privilege then null; end;
  insert into storage.objects(bucket_id,name) values('supplier-images','legacy-path.webp');
end $$;

select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000001',true);
insert into storage.objects(bucket_id,name) values('supplier-images','workspace/retry.webp');
do $$ begin
  if not exists(select 1 from storage.objects where bucket_id='supplier-images' and name='workspace/retry.webp') then
    raise exception 'The owner cannot verify an uploaded image on retry';
  end if;
end $$;
do $$
declare
  fresh constant uuid := '30000000-0000-4000-8000-000000000001';
  exact_match constant uuid := '30000000-0000-4000-8000-000000000002';
  editorial constant uuid := '30000000-0000-4000-8000-000000000003';
  photo text := fresh || '/logo-30000000-0000-4000-8000-000000000019.webp';
  mockup text := fresh || '/mockup-30000000-0000-4000-8000-000000000020.webp';
  payload jsonb;
  result jsonb;
begin
  payload := jsonb_build_object('items',jsonb_build_array(
    jsonb_build_object('id',fresh,'source','Lista--Bolsas--RF.pdf','Instagram_url','@novo_teste44',
      'nome_loja','Dados preservados','source_notes','Anotação anterior','website','https://example.test/store',
      'logo_url',photo,'mockup_url',mockup),
    jsonb_build_object('id',exact_match,'source','Lista--Bolsas--RF.pdf','Instagram_url','https://m.instagram.com/Historica/?abc=123',
      'nome_loja','Dados que não substituem o cadastro anterior'),
    jsonb_build_object('id',editorial,'source','Lista--Bolsas--RF.pdf','Instagram_url','https://instagram.com/rastrosfemininos/')));
  begin perform supplier_admin.restore_bags(payload->'items',true); raise exception 'Direct transfer was allowed';
  exception when insufficient_privilege then null; end;
  result := public.supplier_workspace('restore_bags_check',payload);
  if result->'ids'<>jsonb_build_array(fresh,exact_match) then raise exception 'Preflight IDs incorrect %', result; end if;
  if public.supplier_workspace('load')->'drafts'<>'[]' then raise exception 'Preflight wrote drafts'; end if;
  begin perform public.supplier_workspace('restore_bags',payload);
    raise exception 'Missing private image was accepted';
  exception when raise_exception then
    if sqlerrm not like 'Uma das imagens%' then raise; end if;
  end;
  insert into storage.objects(bucket_id,name) values('supplier-draft-images',photo),('supplier-draft-images',mockup);
  result := public.supplier_workspace('restore_bags',payload);
  if result->>'queued'<>'1' or result->>'duplicates'<>'1' or result->>'catalog'<>'1' then raise exception 'Counts incorrect %',result; end if;
  if not exists(select 1 from jsonb_array_elements(public.supplier_workspace('load')->'drafts') d
    where d->>'id'=fresh::text and d->>'logo_url'=photo and d->>'mockup_url'=mockup
      and d->>'source_notes'='Anotação anterior' and d->>'website'='https://example.test/store' and d->>'status'='pending')
    then raise exception 'Draft content was lost'; end if;
  if not exists(select 1 from jsonb_array_elements(public.supplier_workspace('load')->'drafts') d
    where d->>'id'=exact_match::text and d->>'status'='duplicate') then raise exception 'Exact match stayed in the queue'; end if;
  if exists(select 1 from jsonb_array_elements(public.supplier_workspace('load')->'drafts') d
    where d->>'id'=editorial::text) then raise exception 'Editorial profile entered drafts'; end if;
  payload := jsonb_set(payload,'{items,0,nome_loja}','"Versão antiga"');
  result := public.supplier_workspace('restore_bags',payload);
  if result->>'already'<>'2' or result->'ids'<>'[]' then raise exception 'Transfer was not idempotent %',result; end if;
  if not exists(select 1 from jsonb_array_elements(public.supplier_workspace('load')->'drafts') d
    where d->>'id'=fresh::text and d->>'nome_loja'='Dados preservados') then raise exception 'Retry overwrote draft values'; end if;
end $$;
reset role;
do $$ begin
  if (select count(*) from public.fornecedores where codigo_fornecedor='F999')<>2
    or (select count(*) from public.fornecedores)<>2 then raise exception 'Transfer changed the official fixture'; end if;
end $$;
rollback;
