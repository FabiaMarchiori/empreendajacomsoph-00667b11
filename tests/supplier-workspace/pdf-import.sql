-- Run after the workspace and PDF import migrations on a disposable database.
begin;
set local role authenticated;
select set_config('request.jwt.sub','10000000-0000-4000-8000-000000000001',true);

do $$
declare
  payload jsonb;
  receipt jsonb;
begin
  payload := jsonb_build_object('items',jsonb_build_array(
    jsonb_build_object('source','Regressão PDF.pdf','Instagram_url','https://www.instagram.com/soph_pdf_regressao/'),
    jsonb_build_object('source','Regressão PDF.pdf','Instagram_url','https://www.instagram.com/rastrosfemininos/')));
  receipt := public.supplier_workspace('import',payload);
  if receipt->'totals'->>'imported'<>'1' or receipt->'totals'->>'editorial'<>'1'
     or jsonb_array_length(receipt->'ids')<>1 then
    raise exception 'Unexpected PDF receipt %',receipt;
  end if;
  payload := jsonb_set(payload,'{items,0,source}','"Regressão PDF (1).pdf"');
  receipt := public.supplier_workspace('import',payload);
  if receipt->'ids'<>'[]'::jsonb or receipt->'totals'->>'skipped'<>'1' then
    raise exception 'Duplicate PDF retry %',receipt;
  end if;
  payload := jsonb_set(payload,'{items,0,Instagram_url}','"perfil/inválido"');
  begin
    perform public.supplier_workspace('import',payload);
    raise exception 'Invalid input did not fail';
  exception when raise_exception then
    if sqlerrm <> 'O PDF contém um perfil inválido do Instagram.' then raise; end if;
  end;
end $$;
rollback;
