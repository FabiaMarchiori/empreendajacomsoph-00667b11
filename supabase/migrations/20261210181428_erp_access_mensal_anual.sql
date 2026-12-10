-- Grant ERP to existing and future active Mensal and Anual subscriptions.
do $erp_permission_change$
declare
  definition text := pg_get_functiondef('public.has_erp_access(uuid)'::regprocedure);
  updated_definition text;
begin
  if md5(definition) is distinct from 'c639deedf3ba26fbec22649a8fcbfb1b' then
    raise exception 'Unexpected has_erp_access definition; review before changing it.';
  end if;

  updated_definition := replace(definition, $rule$        OR lower(plano) LIKE '%ecossistema%'$rule$, $rule$        OR lower(plano) LIKE '%ecossistema%'
        OR lower(trim(plano)) IN ('mensal', 'anual')$rule$);
  if md5(updated_definition) is distinct from '53579ce2c6389f89c8f79f0639fcc2e0' then
    raise exception 'ERP access rule was not updated as expected.';
  end if;

  execute updated_definition;
end;
$erp_permission_change$;
