# Gerenciador de imagens dos fornecedores

Rota direta: /admin/imagens-fornecedores. A rota não é publicada nos menus, não exige assinatura para administradores e retorna a tela 404 quando o servidor não confirma is_admin(). Nenhuma chave privilegiada é utilizada.

## Modo de validação
Nesta revisão, WRITE_ENABLED = false bloqueia todos os botões de gravação real, independentemente de VITE_SUPPLIER_MEDIA_WRITES. A rota permite validar busca, seleção, imagens existentes, colagem, zoom, recorte e prévia sem alterar o banco. Não habilitar o flag num ambiente conectado ao banco real até autorização explícita e teste de RLS com contas admin e comum. O bloqueio é uma proteção contra operações acidentais; a autorização real é feita pelo Supabase.

## Persistência
Reutiliza fornecedores.logo_url, fornecedores.mockup_url, bucket supplier-images e políticas admin existentes. O bucket é público para leitura por URL, portanto nunca incluir dados privados. Apenas recortes WebP são enviados, sem captura original. Cada alteração cria um caminho novo, sem sobrescrita; só depois atualiza os registros selecionados. Nenhuma imagem antiga é apagada. Se houver erro de rede, conferir os registros antes de repetir; podem restar arquivos novos não referenciados. A interface disponibiliza download dos URLs anteriores da sessão; restauração automática e limpeza de arquivos não foram incluídas. Não alterar permissões, RLS ou buckets neste PR.

## Testes antes de habilitar o salvamento
- Visitante e membro comum: rota retorna 404, sem controles; RPC is_admin false.
- Administrador: rota carrega catálogo; filtros e contadores conferidos; logo e mockup recortados de prints reais, sem upload em modo de validação.
- Testar 320, 390, 768 e 1366 px, teclado, colagem e arquivos inválidos.
- Em banco isolado/local, verificar negação de upload e UPDATE a membro comum, sucesso para admin e bloqueio se identidade do fornecedor divergir.
- Testar logo individual, mockup individual, ambos e grupo de mesmo código/nome/perfil. Conferir cards, busca, favoritos e detalhes após atualização. Testar falha de upload, falha no UPDATE e recuperação dos URLs anteriores.
- Executar npm run build, npx tsc --noEmit, npm run lint e npm test.
- A gravação real exige aprovação explícita e revisão do bloqueio no código em etapa posterior; não pode ser habilitada por variável de ambiente nesta revisão. Não alterar o Preview 36.

## Acesso ao Deploy Preview
O PR #37 tem destino main apenas para gerar o Deploy Preview. Não realizar merge para publicar. Primeiro entrar com a conta administrativa na página /login do próprio preview; depois abrir /admin/imagens-fornecedores. A sessão de outro ambiente pode não ser compartilhada. A tela de edição só aparece após a confirmação de is_admin() no servidor. A gravação permanece desativada.

## Edição de imagens cadastradas — PR 37

`Editar logo` e `Editar mockup` abrem um modal com zoom, arraste e controles de posição acessíveis por teclado. A prévia é circular (400×400) ou vertical (720×1280). `Salvar edição` valida a exportação WebP e aplica somente o rascunho local; `Cancelar` descarta apenas os ajustes feitos no modal. O layout, os filtros e a seleção do gerenciador permanecem os mesmos.

**Nesta revisão a gravação real está bloqueada explicitamente no código (`WRITE_ENABLED = false`), inclusive se a variável de ambiente estiver habilitada.** A documentação anterior sobre habilitar apenas por flag não se aplica à validação atual. Nenhum upload, UPDATE, migration ou alteração de políticas é executado.

### Originais e recuperação

A primeira edição de uma imagem antiga usa o arquivo atualmente indicado por `logo_url`/`mockup_url`. Partes já removidas antes desse cadastro não podem ser recuperadas. Enquanto o rascunho permanece aberto na sessão, a reedição reutiliza a mesma imagem de origem e os valores de zoom/posição, sem recortar novamente um resultado já processado. A receita versionada (`cropRecipe`) contém origem, dimensões, zoom e posição, preparada para persistência futura. Nenhum original ou receita é salvo em localStorage ou bucket público. Recarregar/trocar o fornecedor descarta rascunhos conforme o comportamento existente.

Persistir originais privados e receitas entre sessões exige uma etapa posterior de armazenamento privado, autorizada separadamente. Não foi criada tabela/bucket nem alterada política nesta etapa. URLs e arquivos anteriores não são sobrescritos ou removidos; o fluxo existente de gravação futura continua criando caminhos versionados (`upsert: false`) e mantendo backup dos links.

### Leitura segura e CORS

A função Netlify `supplier-media-source` recebe somente ID e tipo da imagem. Revalida `is_admin()` com o JWT do solicitante e consulta o campo existente usando RLS, sem service role. Resolve a URL do próprio cadastro, não uma URL arbitrária enviada pelo navegador. Aceita apenas HTTPS em `i.imgur.com` (origens antigas identificadas) ou no caminho público `supplier-images` do projeto Supabase atual. Não segue redirects, não repassa o JWT ao servidor de imagens, limita tempo/bytes e verifica assinaturas PNG/JPEG/WebP. Respostas são privadas, `no-store` e `nosniff`, sem CORS público. Endereços não suportados ou indisponíveis exibem erro e opção de tentar novamente, sem modificar o cadastro. Novos provedores devem ser revisados e incluídos explicitamente na lista permitida.

A função usa a mesma configuração **pública** URL/anon key do cliente; nenhuma credencial privilegiada foi adicionada. `netlify/functions` é o diretório padrão de funções, sem mudanças em redirects globais. Para desenvolvimento Vite puro, o leitor pode ser interceptado nos testes ou executado via runtime Netlify; o Deploy Preview inclui a função real.

### Validação desta revisão

Testes de recorte, cancelar/aplicar, erro de exportação, autorização visitante/membro/admin, whitelist, redirects, limites, arquivos inválidos e ausência de repasse de credenciais. Browser isolado em 1366×768 e 402×874 verifica logos/mockups, zoom, arraste, reedição a partir da origem, cancelamento, erro de leitura e bloqueio dos botões de gravação. O tráfego de teste é interceptado e não altera usuários ou fornecedores reais. Capturas em `/workspace/artifacts/admin-editor`.

Resultado: 28 testes aprovados após incorporar os quatro commits recentes de colagem/arraste/zoom; TypeScript app/node e função Netlify aprovados; build Vite aprovado (aviso preexistente de tamanho do chunk principal); ESLint dos novos módulos e do editor sem erros/avisos. Browser desktop/mobile sem erros de página ou pedidos de gravação.

Integração: os commits concorrentes de colagem/arraste/zoom foram preservados. A habilitação posterior de escrita que apareceu no histórico remoto é substituída nesta revisão pelo bloqueio explícito, conforme a instrução atual de validar a edição sem gravações reais. Nenhum teste desta revisão executa upload/UPDATE em fornecedores reais.
