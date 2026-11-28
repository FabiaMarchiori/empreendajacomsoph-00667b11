-- ERP legado: retirar APENAS EXECUTE diretamente de anon.
-- Permissoes de authenticated e service_role sao mantidas.
-- Alteracao de privilegios reversivel (nenhuma tabela/registro modificado).
-- Acesso anonimo as 14 SECURITY DEFINER foi confirmado em 28/11/2026.
-- Recuperacao: release/soph-gestao-catalogo/rollback/08_restaurar_anon_funcoes.sql
begin;
do $preflight$
declare fn text;
begin
  foreach fn in array array[
    'public.cancelar_compra_estoque(uuid,uuid)',
    'public.cancelar_venda(uuid,uuid)',
    'public.editar_compra_estoque(uuid,uuid,uuid,date,text,text,jsonb)',
    'public.enforce_safe_usuario_role()',
    'public.estornar_compra_estoque(uuid,uuid)',
    'public.finalizar_venda_completa(uuid,uuid,text,text,date,jsonb,integer,date)',
    'public.finalizar_venda_completa(uuid,uuid,text,text,date,jsonb)',
    'public.get_empresa_id_do_usuario(uuid)',
    'public.has_permission(uuid,text)',
    'public.has_role(uuid,public.app_role,uuid)',
    'public.has_role(uuid,public.app_role)',
    'public.registrar_compra_estoque(uuid,uuid,date,text,text,jsonb,uuid)',
    'public.rls_auto_enable()',
    'public.upsert_ecosystem_user(uuid,text,text,uuid)'
  ] loop
    if to_regprocedure(fn) is null then
      raise exception 'Funcao esperada ausente: %', fn;
    end if;
    if not has_function_privilege('anon', fn, 'EXECUTE')
      or not has_function_privilege('authenticated', fn, 'EXECUTE')
      or not has_function_privilege('service_role', fn, 'EXECUTE')
    then
      raise exception 'Estado de ACL inesperado em %; sem alteracao', fn;
    end if;
  end loop;
end $preflight$;
revoke execute on function public.cancelar_compra_estoque(uuid,uuid) from anon;
revoke execute on function public.cancelar_venda(uuid,uuid) from anon;
revoke execute on function public.editar_compra_estoque(uuid,uuid,uuid,date,text,text,jsonb) from anon;
revoke execute on function public.enforce_safe_usuario_role() from anon;
revoke execute on function public.estornar_compra_estoque(uuid,uuid) from anon;
revoke execute on function public.finalizar_venda_completa(uuid,uuid,text,text,date,jsonb,integer,date) from anon;
revoke execute on function public.finalizar_venda_completa(uuid,uuid,text,text,date,jsonb) from anon;
revoke execute on function public.get_empresa_id_do_usuario(uuid) from anon;
revoke execute on function public.has_permission(uuid,text) from anon;
revoke execute on function public.has_role(uuid,public.app_role,uuid) from anon;
revoke execute on function public.has_role(uuid,public.app_role) from anon;
revoke execute on function public.registrar_compra_estoque(uuid,uuid,date,text,text,jsonb,uuid) from anon;
revoke execute on function public.rls_auto_enable() from anon;
revoke execute on function public.upsert_ecosystem_user(uuid,text,text,uuid) from anon;

do $postflight$
declare fn text;
begin
  foreach fn in array array[
    'public.cancelar_compra_estoque(uuid,uuid)',
    'public.cancelar_venda(uuid,uuid)',
    'public.editar_compra_estoque(uuid,uuid,uuid,date,text,text,jsonb)',
    'public.enforce_safe_usuario_role()',
    'public.estornar_compra_estoque(uuid,uuid)',
    'public.finalizar_venda_completa(uuid,uuid,text,text,date,jsonb,integer,date)',
    'public.finalizar_venda_completa(uuid,uuid,text,text,date,jsonb)',
    'public.get_empresa_id_do_usuario(uuid)',
    'public.has_permission(uuid,text)',
    'public.has_role(uuid,public.app_role,uuid)',
    'public.has_role(uuid,public.app_role)',
    'public.registrar_compra_estoque(uuid,uuid,date,text,text,jsonb,uuid)',
    'public.rls_auto_enable()',
    'public.upsert_ecosystem_user(uuid,text,text,uuid)'
  ] loop
    if has_function_privilege('anon', fn, 'EXECUTE') then
      raise exception 'Anon permaneceu autorizado: %', fn;
    end if;
    if not has_function_privilege('authenticated', fn, 'EXECUTE')
      or not has_function_privilege('service_role', fn, 'EXECUTE') then
      raise exception 'Papel legitimo perdeu EXECUTE em %', fn;
    end if;
  end loop;
end $postflight$;
commit;
