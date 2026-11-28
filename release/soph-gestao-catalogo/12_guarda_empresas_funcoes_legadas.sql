-- Proteção reversível de 7 RPCs legadas contra falta de empresa ou vínculo diferente.
-- Preserva serviço técnico (service_role), usuários válidos e assinaturas de função.
-- A alteração substitui SOMENTE o teste de escopo e mantém o restante do ERP.
begin;
do $preflight$
begin
 if pg_get_functiondef('cancelar_compra_estoque(uuid,uuid)'::regprocedure) not like '%auth.uid() IS NOT NULL AND get_empresa_id_do_usuario(auth.uid()) != p_empresa_id%'
 then raise exception 'Unexpected current company guard: cancelar_compra_estoque(uuid,uuid)'; end if;
 if pg_get_functiondef('cancelar_venda(uuid,uuid)'::regprocedure) not like '%auth.uid() IS NOT NULL AND get_empresa_id_do_usuario(auth.uid()) != p_empresa_id%'
 then raise exception 'Unexpected current company guard: cancelar_venda(uuid,uuid)'; end if;
 if pg_get_functiondef('editar_compra_estoque(uuid,uuid,uuid,date,text,text,jsonb)'::regprocedure) not like '%auth.uid() IS NOT NULL AND get_empresa_id_do_usuario(auth.uid()) != p_empresa_id%'
 then raise exception 'Unexpected current company guard: editar_compra_estoque(uuid,uuid,uuid,date,text,text,jsonb)'; end if;
 if pg_get_functiondef('estornar_compra_estoque(uuid,uuid)'::regprocedure) not like '%auth.uid() IS NOT NULL AND get_empresa_id_do_usuario(auth.uid()) != p_empresa_id%'
 then raise exception 'Unexpected current company guard: estornar_compra_estoque(uuid,uuid)'; end if;
 if pg_get_functiondef('finalizar_venda_completa(uuid,uuid,text,text,date,jsonb,integer,date)'::regprocedure) not like '%auth.uid() IS NOT NULL AND get_empresa_id_do_usuario(auth.uid()) != p_empresa_id%'
 then raise exception 'Unexpected current company guard: finalizar_venda_completa(uuid,uuid,text,text,date,jsonb,integer,date)'; end if;
 if pg_get_functiondef('finalizar_venda_completa(uuid,uuid,text,text,date,jsonb)'::regprocedure) not like '%auth.uid() IS NOT NULL AND get_empresa_id_do_usuario(auth.uid()) != p_empresa_id%'
 then raise exception 'Unexpected current company guard: finalizar_venda_completa(uuid,uuid,text,text,date,jsonb)'; end if;
 if pg_get_functiondef('registrar_compra_estoque(uuid,uuid,date,text,text,jsonb,uuid)'::regprocedure) not like '%auth.uid() IS NOT NULL AND get_empresa_id_do_usuario(auth.uid()) != p_empresa_id%'
 then raise exception 'Unexpected current company guard: registrar_compra_estoque(uuid,uuid,date,text,text,jsonb,uuid)'; end if;
end $preflight$;
CREATE OR REPLACE FUNCTION public.cancelar_compra_estoque(p_compra_id uuid, p_empresa_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_compra RECORD; v_item RECORD;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND public.get_empresa_id_do_usuario(auth.uid()) IS DISTINCT FROM p_empresa_id THEN
    RAISE EXCEPTION 'Acesso negado: empresa inválida.';
  END IF;

  SELECT * INTO v_compra FROM public.estoque_compras WHERE id = p_compra_id AND empresa_id = p_empresa_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Compra não encontrada.'; END IF;
  IF v_compra.status IN ('Estornada', 'Cancelada') THEN RAISE EXCEPTION 'Compra já foi % .', v_compra.status; END IF;

  FOR v_item IN SELECT produto_id, quantidade FROM public.estoque_compra_itens WHERE compra_id = p_compra_id LOOP
    UPDATE public.produtos SET quantidade = quantidade - v_item.quantidade WHERE id = v_item.produto_id;
  END LOOP;

  DELETE FROM public.financeiro WHERE compra_id = p_compra_id AND empresa_id = p_empresa_id;
  UPDATE public.estoque_compras SET status = 'Cancelada' WHERE id = p_compra_id;

  RETURN jsonb_build_object('mensagem', 'Compra cancelada com sucesso', 'id_compra', p_compra_id);
EXCEPTION WHEN OTHERS THEN RAISE;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.cancelar_venda(p_venda_id uuid, p_empresa_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_venda RECORD; v_item RECORD;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND public.get_empresa_id_do_usuario(auth.uid()) IS DISTINCT FROM p_empresa_id THEN
    RAISE EXCEPTION 'Acesso negado: empresa inválida.';
  END IF;

  SELECT * INTO v_venda FROM public.vendas WHERE id = p_venda_id AND empresa_id = p_empresa_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Venda não encontrada.'; END IF;
  IF v_venda.status = 'cancelada' THEN RAISE EXCEPTION 'Venda já está cancelada.'; END IF;

  FOR v_item IN SELECT produto_id, quantidade FROM public.itens_venda WHERE venda_id = p_venda_id LOOP
    UPDATE public.produtos SET quantidade = quantidade + v_item.quantidade WHERE id = v_item.produto_id;
  END LOOP;

  DELETE FROM public.financeiro WHERE venda_id = p_venda_id;
  UPDATE public.vendas SET status = 'cancelada' WHERE id = p_venda_id;

  RETURN jsonb_build_object('mensagem', 'Venda cancelada com sucesso', 'id_venda', p_venda_id);
EXCEPTION WHEN OTHERS THEN RAISE;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.editar_compra_estoque(p_compra_id uuid, p_empresa_id uuid, p_fornecedor_id uuid, p_data_compra date, p_forma_pagamento text, p_observacao text DEFAULT NULL::text, p_itens jsonb DEFAULT '[]'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_compra RECORD; v_item RECORD; v_new_item jsonb;
  v_produto_id uuid; v_quantidade integer; v_valor_unitario numeric;
  v_valor_total_item numeric; v_valor_total numeric := 0;
  v_nome_fornecedor text; v_nome_produto text;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND public.get_empresa_id_do_usuario(auth.uid()) IS DISTINCT FROM p_empresa_id THEN
    RAISE EXCEPTION 'Acesso negado: empresa inválida.';
  END IF;

  SELECT * INTO v_compra FROM public.estoque_compras WHERE id = p_compra_id AND empresa_id = p_empresa_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Compra não encontrada.'; END IF;
  IF v_compra.status IN ('Estornada', 'Cancelada') THEN RAISE EXCEPTION 'Compra % não pode ser editada.', v_compra.status; END IF;
  IF jsonb_array_length(p_itens) = 0 THEN RAISE EXCEPTION 'A compra deve conter pelo menos um item.'; END IF;

  SELECT nome INTO v_nome_fornecedor FROM public.contatos WHERE id = p_fornecedor_id AND tipo = 'fornecedor';
  IF v_nome_fornecedor IS NULL THEN RAISE EXCEPTION 'Fornecedor não encontrado.'; END IF;

  FOR v_item IN SELECT produto_id, quantidade FROM public.estoque_compra_itens WHERE compra_id = p_compra_id LOOP
    UPDATE public.produtos SET quantidade = quantidade - v_item.quantidade WHERE id = v_item.produto_id;
  END LOOP;

  DELETE FROM public.estoque_compra_itens WHERE compra_id = p_compra_id;
  DELETE FROM public.financeiro WHERE compra_id = p_compra_id AND empresa_id = p_empresa_id;

  FOR v_new_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_quantidade := (v_new_item->>'quantidade')::integer;
    v_valor_unitario := (v_new_item->>'valor_unitario')::numeric;
    v_valor_total := v_valor_total + (v_quantidade * v_valor_unitario);
  END LOOP;

  UPDATE public.estoque_compras SET
    fornecedor_id = p_fornecedor_id, data_compra = p_data_compra,
    forma_pagamento = p_forma_pagamento, observacao = p_observacao, valor_total = v_valor_total
  WHERE id = p_compra_id;

  FOR v_new_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_produto_id := (v_new_item->>'produto_id')::uuid;
    v_quantidade := (v_new_item->>'quantidade')::integer;
    v_valor_unitario := (v_new_item->>'valor_unitario')::numeric;
    v_valor_total_item := v_quantidade * v_valor_unitario;
    SELECT nome INTO v_nome_produto FROM public.produtos WHERE id = v_produto_id;
    IF v_nome_produto IS NULL THEN RAISE EXCEPTION 'Produto não encontrado: %', v_produto_id; END IF;
    INSERT INTO public.estoque_compra_itens (empresa_id, compra_id, produto_id, quantidade, valor_unitario, valor_total_item)
    VALUES (p_empresa_id, p_compra_id, v_produto_id, v_quantidade, v_valor_unitario, v_valor_total_item);
    UPDATE public.produtos SET quantidade = quantidade + v_quantidade WHERE id = v_produto_id;
  END LOOP;

  SELECT nome INTO v_nome_produto FROM public.produtos WHERE id = ((p_itens->0)->>'produto_id')::uuid;

  INSERT INTO public.financeiro (empresa_id, type, value, descricao, category, status, date, fornecedor_id, compra_id)
  VALUES (p_empresa_id, 'despesa', v_valor_total,
    'Compra de estoque — ' || COALESCE(v_nome_produto, 'Produtos') || ' — ' || v_nome_fornecedor,
    'Compra de Estoque', 'Pago', p_data_compra::text, p_fornecedor_id, p_compra_id);

  RETURN jsonb_build_object('id_compra', p_compra_id, 'valor_total', v_valor_total, 'mensagem', 'Compra editada com sucesso');
EXCEPTION WHEN OTHERS THEN RAISE;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.estornar_compra_estoque(p_compra_id uuid, p_empresa_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_compra RECORD; v_item RECORD;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND public.get_empresa_id_do_usuario(auth.uid()) IS DISTINCT FROM p_empresa_id THEN
    RAISE EXCEPTION 'Acesso negado: empresa inválida.';
  END IF;

  SELECT * INTO v_compra FROM public.estoque_compras WHERE id = p_compra_id AND empresa_id = p_empresa_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Compra não encontrada.'; END IF;
  IF v_compra.status IN ('Estornada', 'Cancelada') THEN RAISE EXCEPTION 'Compra já foi % .', v_compra.status; END IF;

  FOR v_item IN SELECT produto_id, quantidade FROM public.estoque_compra_itens WHERE compra_id = p_compra_id LOOP
    UPDATE public.produtos SET quantidade = quantidade - v_item.quantidade WHERE id = v_item.produto_id;
  END LOOP;

  DELETE FROM public.financeiro WHERE compra_id = p_compra_id AND empresa_id = p_empresa_id;
  UPDATE public.estoque_compras SET status = 'Estornada' WHERE id = p_compra_id;

  RETURN jsonb_build_object('mensagem', 'Compra estornada com sucesso', 'id_compra', p_compra_id);
EXCEPTION WHEN OTHERS THEN RAISE;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.finalizar_venda_completa(p_empresa_id uuid, p_cliente_id uuid, p_status text, p_forma_pagamento text, p_data_vencimento date DEFAULT NULL::date, p_itens jsonb DEFAULT '[]'::jsonb, p_num_parcelas integer DEFAULT 1, p_data_venda date DEFAULT CURRENT_DATE)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_venda_id uuid; v_valor_total numeric := 0; v_item jsonb;
  v_produto_id uuid; v_quantidade integer; v_preco_unitario numeric;
  v_subtotal numeric; v_estoque_atual integer; v_nome_cliente text;
  v_parcela_valor numeric; v_parcela_date date; i integer;
BEGIN
  -- HARDENING: validate caller belongs to empresa
  IF auth.role() IS DISTINCT FROM 'service_role' AND public.get_empresa_id_do_usuario(auth.uid()) IS DISTINCT FROM p_empresa_id THEN
    RAISE EXCEPTION 'Acesso negado: empresa inválida.';
  END IF;

  IF p_status NOT IN ('Recebido', 'Pendente') THEN
    RAISE EXCEPTION 'Status inválido. Use "Recebido" ou "Pendente".';
  END IF;
  IF jsonb_array_length(p_itens) = 0 THEN
    RAISE EXCEPTION 'A venda deve conter pelo menos um item.';
  END IF;

  SELECT nome INTO v_nome_cliente FROM public.contatos WHERE id = p_cliente_id;
  IF v_nome_cliente IS NULL THEN RAISE EXCEPTION 'Cliente não encontrado.'; END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_produto_id := (v_item->>'produto_id')::uuid;
    v_quantidade := (v_item->>'quantidade')::integer;
    v_preco_unitario := (v_item->>'preco_unitario')::numeric;
    v_subtotal := v_quantidade * v_preco_unitario;
    v_valor_total := v_valor_total + v_subtotal;
    SELECT quantidade INTO v_estoque_atual FROM public.produtos WHERE id = v_produto_id;
    IF v_estoque_atual IS NULL THEN RAISE EXCEPTION 'Produto não encontrado: %', v_produto_id; END IF;
    IF v_estoque_atual < v_quantidade THEN RAISE EXCEPTION 'Estoque insuficiente para o produto %', v_produto_id; END IF;
  END LOOP;

  IF p_num_parcelas IS NULL OR p_num_parcelas < 1 THEN p_num_parcelas := 1; END IF;

  INSERT INTO public.vendas (empresa_id, cliente_id, valor_total, status, forma_pagamento, data_vencimento, created_at)
  VALUES (p_empresa_id, p_cliente_id, v_valor_total, 'concluida', p_forma_pagamento, p_data_vencimento, p_data_venda::timestamp with time zone)
  RETURNING id INTO v_venda_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_produto_id := (v_item->>'produto_id')::uuid;
    v_quantidade := (v_item->>'quantidade')::integer;
    v_preco_unitario := (v_item->>'preco_unitario')::numeric;
    v_subtotal := v_quantidade * v_preco_unitario;
    INSERT INTO public.itens_venda (venda_id, produto_id, quantidade, preco_unitario, subtotal)
    VALUES (v_venda_id, v_produto_id, v_quantidade, v_preco_unitario, v_subtotal);
    UPDATE public.produtos SET quantidade = quantidade - v_quantidade WHERE id = v_produto_id;
  END LOOP;

  v_parcela_valor := ROUND(v_valor_total / p_num_parcelas, 2);
  FOR i IN 1..p_num_parcelas LOOP
    IF p_num_parcelas = 1 THEN v_parcela_date := COALESCE(p_data_vencimento, p_data_venda);
    ELSE v_parcela_date := COALESCE(p_data_vencimento, p_data_venda) + ((i - 1) * INTERVAL '1 month')::interval;
    END IF;
    INSERT INTO public.financeiro (empresa_id, type, value, descricao, category, status, date, venda_id)
    VALUES (p_empresa_id, 'receita',
      CASE WHEN i = p_num_parcelas THEN v_valor_total - (v_parcela_valor * (p_num_parcelas - 1)) ELSE v_parcela_valor END,
      CASE WHEN p_num_parcelas > 1 THEN 'Venda p/ ' || v_nome_cliente || ' (' || i || '/' || p_num_parcelas || ')'
        ELSE 'Venda para ' || v_nome_cliente END,
      'Vendas', p_status, v_parcela_date::text, v_venda_id);
  END LOOP;

  RETURN jsonb_build_object('id_venda', v_venda_id, 'valor_total', v_valor_total, 'parcelas', p_num_parcelas, 'mensagem', 'Venda finalizada com sucesso');
EXCEPTION WHEN OTHERS THEN RAISE;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.finalizar_venda_completa(p_empresa_id uuid, p_cliente_id uuid, p_status text, p_forma_pagamento text, p_data_vencimento date DEFAULT NULL::date, p_itens jsonb DEFAULT '[]'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_venda_id uuid; v_valor_total numeric := 0; v_item jsonb;
  v_produto_id uuid; v_quantidade integer; v_preco_unitario numeric;
  v_subtotal numeric; v_estoque_atual integer; v_nome_cliente text;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND public.get_empresa_id_do_usuario(auth.uid()) IS DISTINCT FROM p_empresa_id THEN
    RAISE EXCEPTION 'Acesso negado: empresa inválida.';
  END IF;

  IF p_status NOT IN ('Recebido', 'Pendente') THEN RAISE EXCEPTION 'Status inválido.'; END IF;
  IF jsonb_array_length(p_itens) = 0 THEN RAISE EXCEPTION 'A venda deve conter pelo menos um item.'; END IF;

  SELECT nome INTO v_nome_cliente FROM public.contatos WHERE id = p_cliente_id;
  IF v_nome_cliente IS NULL THEN RAISE EXCEPTION 'Cliente não encontrado.'; END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_produto_id := (v_item->>'produto_id')::uuid;
    v_quantidade := (v_item->>'quantidade')::integer;
    v_preco_unitario := (v_item->>'preco_unitario')::numeric;
    v_subtotal := v_quantidade * v_preco_unitario;
    v_valor_total := v_valor_total + v_subtotal;
    SELECT quantidade INTO v_estoque_atual FROM public.produtos WHERE id = v_produto_id;
    IF v_estoque_atual IS NULL THEN RAISE EXCEPTION 'Produto não encontrado: %', v_produto_id; END IF;
    IF v_estoque_atual < v_quantidade THEN RAISE EXCEPTION 'Estoque insuficiente para o produto %', v_produto_id; END IF;
  END LOOP;

  INSERT INTO public.vendas (empresa_id, cliente_id, valor_total, status, forma_pagamento, data_vencimento)
  VALUES (p_empresa_id, p_cliente_id, v_valor_total, 'concluida', p_forma_pagamento, p_data_vencimento)
  RETURNING id INTO v_venda_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_produto_id := (v_item->>'produto_id')::uuid;
    v_quantidade := (v_item->>'quantidade')::integer;
    v_preco_unitario := (v_item->>'preco_unitario')::numeric;
    v_subtotal := v_quantidade * v_preco_unitario;
    INSERT INTO public.itens_venda (venda_id, produto_id, quantidade, preco_unitario, subtotal)
    VALUES (v_venda_id, v_produto_id, v_quantidade, v_preco_unitario, v_subtotal);
    UPDATE public.produtos SET quantidade = quantidade - v_quantidade WHERE id = v_produto_id;
  END LOOP;

  INSERT INTO public.financeiro (empresa_id, type, value, descricao, category, status, date)
  VALUES (p_empresa_id, 'receita', v_valor_total, 'Venda para ' || v_nome_cliente, 'Vendas', p_status, CURRENT_DATE::text);

  RETURN jsonb_build_object('id_venda', v_venda_id, 'valor_total', v_valor_total, 'mensagem', 'Venda finalizada com sucesso');
EXCEPTION WHEN OTHERS THEN RAISE;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.registrar_compra_estoque(p_empresa_id uuid, p_fornecedor_id uuid, p_data_compra date, p_forma_pagamento text, p_observacao text DEFAULT NULL::text, p_itens jsonb DEFAULT '[]'::jsonb, p_created_by uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_compra_id uuid; v_valor_total numeric := 0; v_item jsonb;
  v_produto_id uuid; v_quantidade integer; v_valor_unitario numeric;
  v_valor_total_item numeric; v_nome_fornecedor text; v_nome_produto text;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND public.get_empresa_id_do_usuario(auth.uid()) IS DISTINCT FROM p_empresa_id THEN
    RAISE EXCEPTION 'Acesso negado: empresa inválida.';
  END IF;

  IF jsonb_array_length(p_itens) = 0 THEN RAISE EXCEPTION 'A compra deve conter pelo menos um item.'; END IF;

  SELECT nome INTO v_nome_fornecedor FROM public.contatos WHERE id = p_fornecedor_id AND tipo = 'fornecedor';
  IF v_nome_fornecedor IS NULL THEN RAISE EXCEPTION 'Fornecedor não encontrado.'; END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_quantidade := (v_item->>'quantidade')::integer;
    v_valor_unitario := (v_item->>'valor_unitario')::numeric;
    v_valor_total := v_valor_total + (v_quantidade * v_valor_unitario);
  END LOOP;

  INSERT INTO public.estoque_compras (empresa_id, fornecedor_id, data_compra, forma_pagamento, valor_total, observacao, created_by, status)
  VALUES (p_empresa_id, p_fornecedor_id, p_data_compra, p_forma_pagamento, v_valor_total, p_observacao, p_created_by, 'Paga')
  RETURNING id INTO v_compra_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_produto_id := (v_item->>'produto_id')::uuid;
    v_quantidade := (v_item->>'quantidade')::integer;
    v_valor_unitario := (v_item->>'valor_unitario')::numeric;
    v_valor_total_item := v_quantidade * v_valor_unitario;
    SELECT nome INTO v_nome_produto FROM public.produtos WHERE id = v_produto_id;
    IF v_nome_produto IS NULL THEN RAISE EXCEPTION 'Produto não encontrado: %', v_produto_id; END IF;
    INSERT INTO public.estoque_compra_itens (empresa_id, compra_id, produto_id, quantidade, valor_unitario, valor_total_item)
    VALUES (p_empresa_id, v_compra_id, v_produto_id, v_quantidade, v_valor_unitario, v_valor_total_item);
    UPDATE public.produtos SET quantidade = quantidade + v_quantidade WHERE id = v_produto_id;
    UPDATE public.produtos SET custo = CASE
      WHEN custo IS NULL OR custo = 0 THEN v_valor_unitario
      ELSE ROUND((custo * quantidade + v_valor_unitario * v_quantidade) / (quantidade + v_quantidade), 2)
    END WHERE id = v_produto_id;
  END LOOP;

  SELECT nome INTO v_nome_produto FROM public.produtos WHERE id = ((p_itens->0)->>'produto_id')::uuid;

  INSERT INTO public.financeiro (empresa_id, type, value, descricao, category, status, date, fornecedor_id, compra_id)
  VALUES (p_empresa_id, 'despesa', v_valor_total,
    'Compra de estoque — ' || COALESCE(v_nome_produto, 'Produtos') || ' — ' || v_nome_fornecedor,
    'Compra de Estoque', 'Pago', p_data_compra::text, p_fornecedor_id, v_compra_id);

  RETURN jsonb_build_object('id_compra', v_compra_id, 'valor_total', v_valor_total, 'mensagem', 'Compra registrada com sucesso');
EXCEPTION WHEN OTHERS THEN RAISE;
END;
$function$
;
do $verify$
begin
 if pg_get_functiondef('cancelar_compra_estoque(uuid,uuid)'::regprocedure) not like '%IS DISTINCT FROM p_empresa_id%'
 then raise exception 'Hardened guard missing: cancelar_compra_estoque(uuid,uuid)'; end if;
 if pg_get_functiondef('cancelar_venda(uuid,uuid)'::regprocedure) not like '%IS DISTINCT FROM p_empresa_id%'
 then raise exception 'Hardened guard missing: cancelar_venda(uuid,uuid)'; end if;
 if pg_get_functiondef('editar_compra_estoque(uuid,uuid,uuid,date,text,text,jsonb)'::regprocedure) not like '%IS DISTINCT FROM p_empresa_id%'
 then raise exception 'Hardened guard missing: editar_compra_estoque(uuid,uuid,uuid,date,text,text,jsonb)'; end if;
 if pg_get_functiondef('estornar_compra_estoque(uuid,uuid)'::regprocedure) not like '%IS DISTINCT FROM p_empresa_id%'
 then raise exception 'Hardened guard missing: estornar_compra_estoque(uuid,uuid)'; end if;
 if pg_get_functiondef('finalizar_venda_completa(uuid,uuid,text,text,date,jsonb,integer,date)'::regprocedure) not like '%IS DISTINCT FROM p_empresa_id%'
 then raise exception 'Hardened guard missing: finalizar_venda_completa(uuid,uuid,text,text,date,jsonb,integer,date)'; end if;
 if pg_get_functiondef('finalizar_venda_completa(uuid,uuid,text,text,date,jsonb)'::regprocedure) not like '%IS DISTINCT FROM p_empresa_id%'
 then raise exception 'Hardened guard missing: finalizar_venda_completa(uuid,uuid,text,text,date,jsonb)'; end if;
 if pg_get_functiondef('registrar_compra_estoque(uuid,uuid,date,text,text,jsonb,uuid)'::regprocedure) not like '%IS DISTINCT FROM p_empresa_id%'
 then raise exception 'Hardened guard missing: registrar_compra_estoque(uuid,uuid,date,text,text,jsonb,uuid)'; end if;
end $verify$;
commit;
