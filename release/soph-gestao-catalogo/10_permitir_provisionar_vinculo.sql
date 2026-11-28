begin;
do $$
begin
 if not exists(select 1 from pg_roles where rolname='soph_catalogo_provisionador' and not rolcanlogin and not rolbypassrls)
 then raise exception 'Provisionador role invalid'; end if;
end $$;
grant soph_catalogo_provisionador to postgres with inherit false, set true;
do $$
begin
 if not pg_has_role('postgres','soph_catalogo_provisionador','SET') then raise exception 'Missing SET privilege'; end if;
 if pg_has_role('postgres','soph_catalogo_provisionador','USAGE') then raise exception 'Unexpected inheritance'; end if;
end $$;
commit;