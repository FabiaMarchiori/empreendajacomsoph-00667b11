## Compras e Movimentações — entrega de 28/11/2026

**Implementação na prévia, ainda sem merge em produção:**
- `src/features/soph-gestao/server/erp-inventory.ts` inclui o registro de compras no esquema legado `estoque_compras` / `estoque_compra_itens`, aumenta estoque, recalcula custo médio ponderado, insere despesa no `financeiro` e grava uma movimentação para cada produto em **uma única transação**. Bloqueio `FOR UPDATE` evita concorrência destrutiva; produto e fornecedor são conferidos no escopo da empresa.
- Ajuste manual define nova quantidade absoluta (não delta informado pelo navegador), exige motivo (5–250 caracteres), confirma estoque anterior sob bloqueio e grava histórico de antes/depois e identidade no servidor. Estoque negativo e ajuste com leitura antiga são recusados. Não implementados cancelamento/estorno de compras para evitar rota destrutiva sem testes específicos.
- `src/features/soph-gestao/screens/StockOperations.tsx` adiciona formulários com visual premium no botão **Registrar compra** e **Ajustar estoque** da tela Produtos, além de histórico de compras e auditoria; sem mudança do visual principal.
- `release/soph-gestao-catalogo/11_compras_estoque_auditavel.sql` aplicada no ERP (`soph_gestao_compras_movimentacoes_auditadas`). **Aditiva:** grants de colunas e políticas RLS específicas para as tabelas legadas de compras e nova tabela privada `soph_catalogo_privado.movimentacoes_estoque`, sem modificar registros ou políticas dos usuários legados.
- `soph-erp-catalog` **v4 ACTIVE** no Supabase ERP, com recursos autenticados `purchases` e `stock`; v1–v3 substituídas pela v4 no mesmo endpoint.
- CI verde: [run 46170238360](https://github.com/FabiaMarchiori/empreendajacomsoph-00667b11/actions/runs/46170238360) após o ajuste de tipagem, com TypeScript, Deno, Vitest, teste integrado isolado Postgres/GoTrue, fumaça 401 e build. Testes unitários adicionais cobrem fornecedor de outra empresa, produto fora do escopo, preço/custo, histórico e concorrência.
- Verificação RLS no banco real: usuário aprovado pode consultar 5 compras e 5 itens legados da Empresa Principal, identidade sintética sem vínculo vê 0. Foram executados **ensaios transacionais reversíveis** com compras + estoque + histórico + financeiro e ajustes, todos concluídos com `ROLLBACK`. Contagens após ensaio: 5 compras, 5 itens, 13 vendas, 28 lançamentos e 0 movimentações novas permanentes. Não foi criado dado de teste persistente.
- **Pendência de aprovação:** validar na prévia autenticada que Registrar compra e Ajustar estoque salvam e permanecem após recarregar; testar com registros de teste designados, e conferir impacto na visão geral. O ERP antigo continua funcionando de forma independente, mas ainda requer teste final.
- Segurança pendente: 14 funções SECURITY DEFINER ainda executáveis por `authenticated` no ERP legado; manter revisão controlada antes da publicação. PR continua draft.

## Dashboard real — entrega de 28/11/2026

**Integração concluída no PR draft e na API de testes:**
- `src/features/soph-gestao/overview/RealDashboard.tsx` reaproveita a identidade premium e o layout original: quatro cards, ações rápidas, gráficos, receitas/despesas, categorias, resumo e estoque em atenção.
- `src/features/soph-gestao/server/erp-dashboard.ts` agrega valores no servidor com consultas parametrizadas de `vendas`, `itens_venda`, `financeiro` e `produtos` sob a role RLS da empresa. Período contábil usa calendário `America/Sao_Paulo`. Vendas concluídas alimentam faturamento e itens vendidos; despesas pagas alimentam despesa do período; resultado estimado é faturamento menos despesas pagas. Fluxo mensal usa recebimentos e despesas liquidados de `financeiro`, não duplica vendas.
- O Dashboard **não usa mais números da demonstração**. Métricas sem registros mostram zero, e falhas de API geram mensagem de erro, nunca números inventados. Compras ainda indisponíveis levam à tela de Estoque onde a limitação aparece.
- `soph-erp-catalog` **v2 ACTIVE** implantada no Supabase ERP `qdfjujkfclfoojjofgpq`; inclui `dashboard` somente GET, autenticação na origem EmpreendaJá e escopo por empresa. Não fez merge do site.
- CI do PR em [run 46168957886](https://github.com/FabiaMarchiori/empreendajacomsoph-00667b11/actions/runs/46168957886) **SUCCESS**: TypeScript, Deno, testes unitários, integração descartável, HTTP anônimo rejeitado, build. Teste agregado manual SQL na empresa autorizada: novembro com 3 vendas, faturamento R$ 54,00, 3 itens. Sob identidade não autorizada, agregados de vendas/finanças e contagem de produtos/itens foram zero. Nenhum registro de negócio foi modificado nesta etapa.
- PR #29 continua rascunho, Netlify Deploy Preview #29 é ambiente de avaliação. Verificar visual, filtros, exatidão de valores e responsividade com a conta piloto antes de qualquer merge.
- Próximas entregas: registrar compras, ajustar estoque de modo auditável, revisão de permissões de funções legadas para usuários autenticados e testes finais do ERP antigo.

## Atualização — ponte interna sem senha compartilhada (28/11/2026)

- Foi criada e **implantada** a Edge Function `soph-erp-catalog` v1 no **Supabase do ERP** (`qdfjujkfclfoojjofgpq`), com `verify_jwt=false` **deliberado** porque o JWT pertence ao projeto Auth separado, do EmpreendaJá. A função valida o Bearer token com `auth.getUser(token)` na origem correta, confirma issuer, audience, expiração, e-mail e direito ERP antes de qualquer consulta; chamadas sem Bearer recebem 401.
- A conexão Postgres usa exclusivamente `SUPABASE_DB_URL` **injetada automaticamente pelo Supabase no projeto ERP**; não exige `SOPH_ERP_CATALOG_DATABASE_URL` nem criar senha para `soph_catalogo_transport`. Isso elimina compartilhamento de credencial entre dois projetos. A função exige host e usuário `postgres` do projeto ERP e força `SET LOCAL ROLE soph_catalogo_discovery` ou `soph_catalogo_backend` no começo de **cada transação**, conferindo `current_user`. As consultas operacionais rodam sob políticas RLS do papel restrito, nunca sob o papel `postgres` diretamente.
- A tela usa a **chave publicável** do ERP, não `service_role`, para chamar `/functions/v1/soph-erp-catalog` com o JWT da sessão do EmpreendaJá; a senha do banco nunca aparece no navegador. O frontend permanece na branch, **não foi publicado**.
- A função antiga `soph-catalog` permanece instalada no Supabase **EmpreendaJá**, mas o novo frontend não a chama e ela continua **inoperante sem `SOPH_ERP_CATALOG_DATABASE_URL`**. Não implantar secrets antigos.
- **Nenhum vínculo proprietário foi aprovado automaticamente**. Pesquisa por UUID encontrou uma conta da tabela de ecossistema correspondente ao Auth, mas sem `empresa_id`; não é prova de titularidade. O acesso real não poderá ser habilitado antes de aprovar esse vínculo.
- Segurança do ERP legado: os 14 avisos de execução anônima foram corrigidos pela migração 08. Restam alertas de `authenticated` (14 funções), que exigem revisão sem afetar funções antigas.
- O CI verifica TypeScript, Deno das duas variantes, testes unitários/integração, build e resposta 401 ao endpoint ERP sem token. Um CI verde **não prova operações autenticadas de ponta a ponta**; ainda é obrigatório testar contas e empresas diferentes.

**Pendências atuais de liberação:** vincular conta Auth verificada à empresa confirmada; ensaio ponta a ponta com duas contas e dados fictícios; revisão dos grants `authenticated` das funções legadas; autorização de merge/publicação.

# Soph Gestão 2.0 — entrega do catálogo real (PR #29)

## Estado confirmado em 28/11/2026

**Banco ERP:** `qdfjujkfclfoojjofgpq`. Migrações aplicadas diretamente, nessa ordem:

1. `soph_catalogo_campos_aditivos` (campos Contatos/Produtos, constraints, índice).
2. `soph_catalogo_vinculos_privados` (roles, vínculos privados, RLS).
3. `soph_catalogo_acl_funcoes_legadas` (REVOKE de EXECUTE de PUBLIC nas 14 funções antigas; **grants diretos anon/authenticated/service_role preservados**).
4. `soph_catalogo_rls_grants` (políticas e grants por coluna).
5. `soph_catalogo_api_roles` (role de descoberta, transporte sem senha, concessões mínimas e política de empresa).
6. `soph_catalogo_vendas_financeiro_rls` (grants limitados e RLS por empresa para Vendas, Itens de Venda e Financeiro).

Os SQLs de pré-verificação e verificação de permissões passaram. As conferências posteriores indicaram 41 contatos, 7 produtos, 10 vendas, 16 itens de venda, 25 lançamentos financeiros e 0 vínculos aprovados. **Não executar novamente essas migrações indiscriminadamente**.

## O que foi desenvolvido

- `supabase/functions/soph-catalog/index.ts`: autentica token no Auth da aplicação, valida e-mail confirmado, verifica o benefício ERP via `has_erp_access` e usa o vínculo privado para determinar a empresa. O `companyId` **não é confiado ao navegador**. Acesso SQL somente em transação com `SET LOCAL ROLE`, parâmetros de escopo locais e RLS.
- `src/features/soph-gestao/screens/RealCatalog.tsx`: telas reais de Contatos e Produtos (listagem, cadastro, edição, paginação). Erro fechado quando credenciais/vínculo faltam; não usa fixtures como substituto silencioso.
- `Overview.tsx`: Contatos e Produtos usam RealCatalog. Vendas e Financeiro usam RealOperations com leitura, lançamento e edição limitada pelo escopo da empresa. **Dashboard permanece em demonstração e está identificado.**
- `erp-sales-finance.ts`: registra vendas em uma transação que bloqueia produtos, calcula total dos preços lidos no banco, insere itens, baixa estoque e cria a receita; contas manuais podem ser cadastradas e quitadas. Sem exclusões de histórico. Financeiro vinculado a vendas ou compras não pode ser quitado pela rotina manual.
- `tsconfig.soph-catalog.json`, `.github/workflows/soph-catalog-ci.yml`: verificação da função Edge no Deno, testes unitários, testes de autenticação/RLS com PostgreSQL e GoTrue descartáveis e build do app.

## Etapas que faltam antes de liberar clientes

1. **Provisionar credencial restrita com segurança.** Role `soph_catalogo_transport` está `LOGIN NOINHERIT NOBYPASSRLS`, **sem senha**. Gerar credencial aleatória com armazenamento seguro, criar senha somente na role restrita e configurar `SOPH_ERP_CATALOG_DATABASE_URL` como segredo de runtime Supabase Edge no projeto EmpreendaJá. Formato: URL PostgreSQL do banco ERP, nunca usar `postgres`, `service_role` ou uma key de alto privilégio. O backend rejeita host e username incompatíveis com o projeto ERP. **Não registrar ou enviar senha por PR, logs ou mensagens.**
2. Usar a variável automática `SUPABASE_ANON_KEY` do Supabase Edge do projeto EmpreendaJá; a API fica no Supabase independentemente do host frontend.
3. **Aprovar vínculos administrativos reais** com `05_aprovar_vinculo.psql`, conferindo o UUID de uma conta Auth **com e-mail confirmado** na aplicação e o UUID da empresa ERP por documentação/autorização da titular. Não usar correspondência por e-mail como prova. Nenhum vínculo foi aprovado até o registro deste documento.
4. Testar na prévia/ambiente não público: login próprio, ausência de acesso, benefício revogado, conta sem vínculo, outra empresa, CRUD com registros fictícios e releitura após recarregar, paginação, concorrência e conta legada. Testar cliente antigo com autorização e manter registros reais inalterados.
5. Revisar as 14 concessões diretas antigas ao papel `anon` apontadas pelo Supabase Security Advisor. O REVOKE de `PUBLIC` **não eliminou** esses avisos; alterações adicionais podem afetar o ERP antigo.
6. Confirmar estratégia de recuperação/backup antes de mudanças potencialmente destrutivas. Nenhuma evidência de restauração foi validada nesta etapa.
7. Liberar a branch somente após prévia aprovada, sem mesclar automaticamente outras mudanças de segurança ou assinaturas do EmpreendaJá.

## Hospedagem independente

O frontend chama Supabase Edge Functions via `supabase.functions.invoke`. A API e os segredos pertencem ao projeto Supabase do EmpreendaJá, não ao Netlify. Nenhuma senha deve ir para o browser. A função Edge não foi implantada nesta etapa, pois o transporte ainda não possui uma senha segura e os vínculos ainda não foram aprovados.

## Limitações intencionais

- A API não permite exclusão, alteração arbitrária de estoque ou edição de uma venda concluída. Inclui registro de vendas e lançamentos financeiros, além de quitação manual de contas sem vínculos com vendas/compras. Compras, parcelamento e conciliação detalhada ainda exigem contratos próprios.
- A interface de vendas usa preço do banco e estoque da transação, nunca o preço enviado pelo navegador. **Ainda exige testes reais para concorrência, valores, RLS e recuperação**, mesmo com testes unitários aprovados.
- O Dashboard permanece demonstrativo. Não publicar como painel financeiro real enquanto suas métricas não forem alimentadas por consultas autorizadas.
- `has_erp_access` é a fonte comercial atual; a revisão de segurança das assinaturas do EmpreendaJá continua sendo uma frente separada.
- Os testes em GitHub CI validam código, banco/auth descartáveis e RLS, **não** substituem ensaio ponta a ponta com credenciais de produção em prévia isolada.
- Se a conexão estiver ausente ou falhar, a interface informa indisponibilidade em vez de salvar dados no navegador. O site poderá mudar de hospedagem sem reconfigurar o backend: a tela usa `supabase.functions.invoke("soph-catalog")`.

## Verificação pós-release (consultas somente leitura)

```sql
select
  (select count(*) from public.contatos) as contatos,
  (select count(*) from public.produtos) as produtos,
  (select count(*) from soph_catalogo_privado.vinculos) as vinculos;
```

Em caso de falha do front, reverter **apenas o deploy** para a versão anterior, preservando tabelas e vínculos. Não executar exclusões de schema, role, dados ou reset de migrações sem análise independente.
