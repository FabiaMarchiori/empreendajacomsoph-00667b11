-- Reversao EXCLUSIVA da migracao 08 em caso de regressao comprovada no ERP legado.
-- Reabre risco conhecido: executar somente apos avaliacao e registrar incidente.
begin;
grant execute on function public.cancelar_compra_estoque(uuid,uuid) to anon;
grant execute on function public.cancelar_venda(uuid,uuid) to anon;
grant execute on function public.editar_compra_estoque(uuid,uuid,uuid,date,text,text,jsonb) to anon;
grant execute on function public.enforce_safe_usuario_role() to anon;
grant execute on function public.estornar_compra_estoque(uuid,uuid) to anon;
grant execute on function public.finalizar_venda_completa(uuid,uuid,text,text,date,jsonb,integer,date) to anon;
grant execute on function public.finalizar_venda_completa(uuid,uuid,text,text,date,jsonb) to anon;
grant execute on function public.get_empresa_id_do_usuario(uuid) to anon;
grant execute on function public.has_permission(uuid,text) to anon;
grant execute on function public.has_role(uuid,public.app_role,uuid) to anon;
grant execute on function public.has_role(uuid,public.app_role) to anon;
grant execute on function public.registrar_compra_estoque(uuid,uuid,date,text,text,jsonb,uuid) to anon;
grant execute on function public.rls_auto_enable() to anon;
grant execute on function public.upsert_ecosystem_user(uuid,text,text,uuid) to anon;
commit;
