# Gerenciador de Fornecedores

A rota `/admin/imagens-fornecedores` conserva a autorização e o editor de mídias existentes. O cadastro editorial e os rascunhos usam a RPC `public.supplier_workspace`. A autenticação do gerenciador é conferida também no banco por conta confirmada e `is_admin()`. A RPC é invocadora e delega a uma função em schema privado. O catálogo usa as mesmas colunas comerciais e a sequência existente. A migração cria somente estruturas administrativas e políticas do bucket privado.

| Estrutura | Função |
| --- | --- |
| `supplier_admin.drafts` | Dados comerciais, origem, estado, versão, revisão de duplicidades e vínculo com o catálogo |
| `supplier_admin.events` | Histórico de importação, edição, revisão e publicação |
| `supplier_admin.preferences` | Último registro selecionado e filtros da conta |
| `supplier-draft-images` | Cópias WebP privadas, em caminhos exclusivos. Prévia assinada de curta duração |
| Pasta `workspace/` em `supplier-images` | Cópias definitivas criadas após confirmação explícita, com referências no catálogo |

O salvamento confere a versão do registro e mantém a edição local em caso de falha. A publicação confere novamente versão, categorias, imagens e possíveis duplicidades. A inserção e o vínculo são transacionais no PostgreSQL. O upload e a inserção acontecem em serviços diferentes. Uma falha depois da cópia definitiva pode deixar um arquivo sem referência no prefixo `workspace/`. O retry usa o mesmo caminho e o reconciliador futuro deve conferir as referências do catálogo antes de remover qualquer arquivo. Mantêm-se as mídias anteriores.

## Teste isolado

Use um PostgreSQL descartável com as tabelas sintéticas de `fixture.sql`. A fixture usa nomes dos papéis padrão da Supabase e deve rodar apenas no banco isolado. Execute, na ordem, a fixture, a migração `20261214114555_supplier_workspace.sql` e os testes `workspace.sql` e `transfer.sql`, com `psql -v ON_ERROR_STOP=1`. O teste abre uma transação e faz rollback. Para o frontend, use `npm ci`, `npm run build` e execute os testes Vitest da área de fornecedores. O preview com a sessão de demonstração usa dados sintéticos.

Os PDFs textuais e anotações embutidas são lidos localmente. PDFs sem texto ou links exigem tratamento separado. A pesquisa assistida abre fontes externas, e as informações e respectivas fontes ficam a cargo da revisão administrativa.

## Ativação e reversão

Valide a migração em uma instância isolada com Storage e PostgREST reais. Compare a contagem e a assinatura dos registros do catálogo antes e depois. Aplique a migração somente após autorização. A flag `VITE_SUPPLIER_WORKSPACE_PUBLISH=true` habilita as ações explícitas de publicação e atualização de campos do catálogo na interface oficial.

Para reverter a ativação, execute [rollback.sql](rollback.sql) como administrador do banco. O script desativa os dois pontos de entrada da RPC, retira as políticas novas do Storage e preserva rascunhos, mídias, histórico e catálogo. Em seguida, restaure o deploy anterior do Netlify. Confira que a conta administrativa não acessa mais a RPC nem grava em `supplier-draft-images`, e que a leitura das imagens existentes continua disponível. Se algum fornecedor tiver sido publicado manualmente antes da reversão, use o histórico para conferir suas referências antes de qualquer intervenção. A reativação requer uma migração posterior que restaure apenas os grants e as políticas retiradas.

## Transferência temporária do lote de Bolsas

No gerenciador oficial, abra **Transferir rascunhos de Bolsas** e selecione **Importar rascunhos do Preview #44**. Use o arquivo `Rascunhos-Bolsas-PR44.json` exportado no navegador onde os dados foram preenchidos. O servidor reclassifica perfis com base no catálogo, exclui `@rastrosfemininos` e deixa os registros e imagens no espaço administrativo. A operação preserva as imagens copiadas, confirma os caminhos no bucket privado e pode ser repetida sem sobrescrever rascunhos. Correspondências exatas ficam em **Duplicados**. Correspondências possíveis ainda exigem revisão antes de aprovar. A transferência nunca chama a publicação.

O botão temporário depende de `VITE_SUPPLIER_BAGS_TRANSFER=true` e do domínio oficial. Após recuperar o lote, remova a flag para ocultar o botão, mantendo os rascunhos transferidos. Em caso de falha de conexão, repita com o mesmo arquivo. Arquivos que chegaram ao bucket privado antes da falha são reutilizados somente quando o conteúdo é idêntico.

## Deploy Preview da PR #44

O Netlify gera uma página demonstrativa quando o contexto é `deploy-preview`, o número da PR é 44 e a origem é a esperada para essa PR. O Vite usa uma entrada separada, um cliente local sem credenciais e mídias e PDFs sintéticos. Rascunhos e preferências ficam no armazenamento do navegador, e as imagens ficam no IndexedDB do preview. A página inclui links para baixar as amostras. A regra de build não se aplica à produção nem aos outros previews.

## Backup e pendências de validação

O [roteiro de backup manual e restauração](BACKUP.md) cobre o banco, as permissões, os objetos do Storage e as imagens externas do catálogo. O ensaio anterior com a fixture comprovou a restauração de dados, RLS e quatro mídias em PostgreSQL e Storage reais. O backup de produção depende das credenciais administrativas obtidas pela responsável diretamente no painel.

A comparação da PR com a `main` encontrou as mesmas duas falhas da área jurídica. A instalação limpa na `main` também apontou divergência entre `package.json` e o lockfile para `@lovable.dev/vite-plugin-hmr-gate`. O job do ERP falhou por resolução DNS do host do Supabase. Esses itens ficam fora da correção de salvamento.

O alerta crítico [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) cobre `cross-spawn` nas versões `>=7.0.0 <7.1.0`. A versão `7.0.6` já consta dos dois lockfiles. É uma dependência transitiva na cadeia Tailwind → Sucrase → Glob → foreground-child. A condição do alerta envolve subprocessos de arquivos em lote no Windows. O Gerenciador não chama o pacote e o código de navegador não inicia subprocessos. Isso não elimina a aplicabilidade do alerta a ferramentas de build que executem esses subprocessos no Windows.
