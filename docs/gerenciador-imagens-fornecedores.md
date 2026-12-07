# Gerenciador de imagens dos fornecedores

Rota direta: /admin/imagens-fornecedores. A rota não é publicada nos menus, não exige assinatura para administradores e retorna a tela 404 quando o servidor não confirma is_admin(). Nenhuma chave privilegiada é utilizada.

## Modo de validação
Por padrão, VITE_SUPPLIER_MEDIA_WRITES não está definida e todos os botões de salvar ficam desabilitados. A rota permite validar busca, seleção, imagens existentes, colagem, zoom, recorte e prévia sem alterar o banco. Não habilitar o flag num ambiente conectado ao banco real até autorização explícita e teste de RLS com contas admin e comum. A flag é somente uma proteção contra operações acidentais; a autorização real é feita pelo Supabase.

## Persistência
Reutiliza fornecedores.logo_url, fornecedores.mockup_url, bucket supplier-images e políticas admin existentes. O bucket é público para leitura por URL, portanto nunca incluir dados privados. Apenas recortes WebP são enviados, sem captura original. Cada alteração cria um caminho novo, sem sobrescrita; só depois atualiza os registros selecionados. Nenhuma imagem antiga é apagada. Se houver erro de rede, conferir os registros antes de repetir; podem restar arquivos novos não referenciados. A interface disponibiliza download dos URLs anteriores da sessão; restauração automática e limpeza de arquivos não foram incluídas. Não alterar permissões, RLS ou buckets neste PR.

## Testes antes de habilitar o salvamento
- Visitante e membro comum: rota retorna 404, sem controles; RPC is_admin false.
- Administrador: rota carrega catálogo; filtros e contadores conferidos; logo e mockup recortados de prints reais, sem upload em modo de validação.
- Testar 320, 390, 768 e 1366 px, teclado, colagem e arquivos inválidos.
- Em banco isolado/local, verificar negação de upload e UPDATE a membro comum, sucesso para admin e bloqueio se identidade do fornecedor divergir.
- Testar logo individual, mockup individual, ambos e grupo de mesmo código/nome/perfil. Conferir cards, busca, favoritos e detalhes após atualização. Testar falha de upload, falha no UPDATE e recuperação dos URLs anteriores.
- Executar npm run build, npx tsc --noEmit, npm run lint e npm test.
- Somente após aprovação e validação, configurar VITE_SUPPLIER_MEDIA_WRITES=true no ambiente autorizado e reconstruir. Não ativar no Preview 36 por padrão.

## Acesso ao Deploy Preview
O PR #37 tem destino main apenas para gerar o Deploy Preview. Não realizar merge para publicar. Primeiro entrar com a conta administrativa na página /login do próprio preview; depois abrir /admin/imagens-fornecedores. A sessão de outro ambiente pode não ser compartilhada. A tela de edição só aparece após a confirmação de is_admin() no servidor. A gravação permanece desativada.
