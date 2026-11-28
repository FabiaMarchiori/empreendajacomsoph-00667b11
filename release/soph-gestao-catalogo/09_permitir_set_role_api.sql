-- A conexão interna SUPABASE_DB_URL do projeto ERP utiliza postgres.
-- postgres não herda acesso nem pode assumir os papéis restritos até receber SET.
-- Esta migração é somente membership (SEM alterações de RLS, tabelas ou dados).
-- Reversão: REVOKE soph_catalogo_backend, soph_catalogo_discovery FROM postgres;
begin;
do $preflight$
begin
  if not exists (
    select 1 from pg_roles where rolname='postgres' and rolcanlogin
  ) then raise exception 'Expected managed postgres login not found'; end if;
  if not exists (
    select 1 from pg_roles where rolname='soph_catalogo_backend'
      and not rolcanlogin and not rolinherit and not rolbypassrls
  ) then raise exception 'Restricted backend role not found'; end if;
  if not exists (
    select 1 from pg_roles where rolname='soph_catalogo_discovery'
      and not rolcanlogin and not rolinherit and not rolbypassrls
  ) then raise exception 'Restricted discovery role not found'; end if;
end $preflight$;
grant soph_catalogo_backend to postgres with inherit false, set true;
grant soph_catalogo_discovery to postgres with inherit false, set true;
do $verification$
begin
  if not pg_has_role('postgres','soph_catalogo_backend','SET')
    or not pg_has_role('postgres','soph_catalogo_discovery','SET')
  then raise exception 'Role switch unavailable'; end if;
  if pg_has_role('postgres','soph_catalogo_backend','USAGE')
    or pg_has_role('postgres','soph_catalogo_discovery','USAGE')
  then raise exception 'Roles are incorrectly inherited'; end if;
end $verification$;
commit;
