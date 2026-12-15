-- Run only against a disposable database with the supplier workspace fixture and plan table.
begin;
insert into public.assinaturas values
  ('10000000-0000-4000-8000-000000000002','Bolsas R$19,99 anual','ativa',null),
  ('10000000-0000-4000-8000-000000000004','Mensal','ativa',now()+interval '1 day'),
  ('10000000-0000-4000-8000-000000000005','Anual','ativa',null),
  ('10000000-0000-4000-8000-000000000006','bolsas','ativa',now()-interval '1 day');
insert into public.fornecedores(id,nome_loja,"Instagram_url",categoria,codigo_fornecedor,logo_url,mockup_url) values
  (10001,'Multi teste','https://www.instagram.com/multi_teste/','BIJOUTERIAS E SEMIJOIAS','F10001','original-logo','original-mockup'),
  (10002,'Somente Bolsa','https://www.instagram.com/so_bolsa/','BOLSAS, MOCHILAS E MALAS','F10002',null,null),
  (10003,'Somente Fitness','https://www.instagram.com/so_fitness/','MODA FITNESS','F10003',null,null);

set local role authenticated;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000001',true);
do $$
declare
  original jsonb := jsonb_build_object('nome_loja','Multi teste','Instagram_url','https://www.instagram.com/multi_teste/',
    'categoria','BIJOUTERIAS E SEMIJOIAS','Whatsapp',null,'Endereco',null,'categorias_adicionais',jsonb_build_array());
  fields jsonb;
  receipt jsonb;
  draft_id uuid;
  draft_fields jsonb;
  published jsonb;
  published_id bigint;
  retry jsonb;
begin
  fields := original || '{"categorias_adicionais":["BOLSAS, MOCHILAS E MALAS","bolsas, mochilas e malas"]}'::jsonb;
  receipt := public.supplier_workspace('edit_catalog',jsonb_build_object('id',10001,'expected',original,'fields',fields));
  if receipt->'categorias_adicionais' <> '["BOLSAS, MOCHILAS E MALAS"]'::jsonb
    or receipt->>'codigo_fornecedor'<>'F10001' or receipt->>'logo_url'<>'original-logo' or receipt->>'mockup_url'<>'original-mockup'
    then raise exception 'Saving memberships changed supplier identity %', receipt; end if;
  begin
    perform public.supplier_workspace('edit_catalog',jsonb_build_object('id',10001,'expected',original,'fields',fields));
    raise exception 'Stale membership edit was accepted';
  exception when sqlstate 'PT409' then null; end;

  receipt := public.supplier_workspace('import', '{"items":[{"Instagram_url":"https://www.instagram.com/multi_pdf/","categoria":"MODA FITNESS","categorias_adicionais":["BOLSAS, MOCHILAS E MALAS"],"source":"Teste Multi.pdf","source_location":"Página 1","source_batch":"10000000-0000-4000-8000-000000000045"}]}');
  draft_id := (receipt->'ids'->>0)::uuid;
  select d into draft_fields from jsonb_array_elements(public.supplier_workspace('load')->'drafts') d where d->>'id'=draft_id::text;
  if draft_fields->'categorias_adicionais' <> '["BOLSAS, MOCHILAS E MALAS"]'::jsonb or draft_fields->>'status'<>'pending'
    then raise exception 'New multi-category draft was lost %',draft_fields; end if;
  draft_fields := draft_fields || '{"nome_loja":"Nova loja teste","Whatsapp":"00000000019","Endereco":"Via Independente 77","categorias_adicionais":["BIJOUTERIAS E SEMIJOIAS","BOLSAS, MOCHILAS E MALAS"]}'::jsonb;
  draft_fields := draft_fields || jsonb_build_object('logo_url',draft_id||'/logo-10000000-0000-4000-8000-000000000046.webp','mockup_url',draft_id||'/mockup-10000000-0000-4000-8000-000000000047.webp');
  insert into storage.objects(bucket_id,name) values ('supplier-draft-images',draft_fields->>'logo_url'),('supplier-draft-images',draft_fields->>'mockup_url');
  receipt := public.supplier_workspace('save',jsonb_build_object('id',draft_id,'version',0,'fields',draft_fields));
  if receipt->>'status'<>'preparing' or jsonb_array_length(receipt->'categorias_adicionais')<>2 then raise exception 'Save not complete %',receipt; end if;
  perform public.supplier_workspace('approve',jsonb_build_object('id',draft_id,'version',1));
  reset role;
  insert into storage.objects(bucket_id,name) values ('supplier-images','workspace/'||(draft_fields->>'logo_url')),('supplier-images','workspace/'||(draft_fields->>'mockup_url'));
  set local role authenticated;
  published := public.supplier_workspace('publish',jsonb_build_object('ids',array[draft_id],'versions',jsonb_build_object(draft_id,2)));
  published_id := (published->0->>'id')::bigint;
  retry := public.supplier_workspace('publish',jsonb_build_object('ids',array[draft_id],'versions',jsonb_build_object(draft_id,2)));
  if retry<>published or (select count(*) from public.fornecedores where "Instagram_url"='https://www.instagram.com/multi_pdf/')<>1
    or (select cardinality(categorias_adicionais) from public.fornecedores where id=published_id)<>2
    then raise exception 'Publication lost associations or repeated supplier'; end if;
end;
$$;

select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000002',true);
do $$ begin
  if (select count(*) from public.fornecedores)<>3
    or not exists (select 1 from public.fornecedores where id=10001)
    or not exists (select 1 from public.fornecedores where id=10002)
    or not exists (select 1 from public.fornecedores where "Instagram_url"='https://www.instagram.com/multi_pdf/')
    then raise exception 'Bolsas scope did not include exactly Bags members'; end if;
  begin
    perform public.supplier_workspace('load');
    raise exception 'Subscriber accessed admin workspace';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000004',true);
do $$ begin if (select count(*) from public.fornecedores)<>6 then raise exception 'Monthly plan lost catalog access'; end if; end $$;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000005',true);
do $$ begin if (select count(*) from public.fornecedores)<>6 then raise exception 'Annual plan lost catalog access'; end if; end $$;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000006',true);
do $$ begin if exists (select 1 from public.fornecedores) then raise exception 'Expired plan saw suppliers'; end if; end $$;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000007',true);
do $$ begin if exists (select 1 from public.fornecedores) then raise exception 'Account without plan saw suppliers'; end if; end $$;
rollback;
