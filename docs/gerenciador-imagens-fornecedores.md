# Gerenciador de Imagens dos Fornecedores

Acesse **Conta / Plano → Área administrativa → Acessar gerenciador** ou abra `/admin/imagens-fornecedores` na mesma origem em que fez login. A sessão é consultada antes de carregar o catálogo. O gerenciador e o atalho aparecem somente para a conta autorizada, com e-mail verificado e papel de administradora confirmados no servidor. Os demais usuários recebem a página genérica do aplicativo ao tentar o endereço direto.

No Preview #37, o servidor devolve a aplicação com HTTP 200 para a rota direta. A versão anterior exibia a própria tela 404 quando o Supabase não confirmava a permissão. O redirect de SPA existente continua atendendo links diretos e recarregamentos.

A integração incorpora apenas a rota, o atalho de Conta, o editor e o leitor administrativo da PR #37. O gerenciador consulta nomes, códigos e categorias, abre imagens cadastradas, aceita arquivo ou colagem e permite ajustar zoom, posição e preenchimento. A edição permanece em rascunho até a gravação. Logos são exportados em WebP 400 × 400 e mockups em 720 × 1280.

## Verificação e ativação

- O `netlify.toml` habilita `VITE_SUPPLIER_MEDIA_WRITES=true` apenas no contexto Production. O aplicativo também exige um build de produção servido em um dos dois domínios oficiais listados no código. A opção por si só não habilita gravação em Deploy Preview.
- A função Netlify valida o e-mail da sessão pelo Supabase Auth e, em seguida, consulta o RPC `is_admin()`. A mesma regra protege a consulta de permissão e a leitura de imagens. O Supabase mantém a RLS existente. Aceita apenas URLs cadastradas de Imgur ou do bucket público `supplier-images` do projeto. Imagens importadas permanecem locais durante a revisão.
- Antes da publicação, validar o acesso com a conta autorizada e testar a atualização de logo e mockup em catálogo isolado. Verificar também a negativa para as demais contas, a associação por código/nome/perfil, a remoção individual e a recuperação por URL anterior.
- Cada arquivo é gravado em caminho único com `upsert: false`. O gerenciador atualiza os campos de imagem do fornecedor, salva os URLs anteriores para download durante a sessão e mantém os objetos antigos. A remoção desvincula o campo de um registro. Uma falha após o upload pode deixar um arquivo novo sem referência.
- As imagens ilustrativas aprovadas nos cards de categoria são assets locais do redesign. O gerenciador altera os campos do cadastro, que são usados onde o aplicativo exibe imagens cadastradas. Isso conserva as ilustrações aprovadas e o layout publicado.
- Para desativar gravação, remover a opção e reconstruir o sistema. Para desfazer uma alteração de imagem, restaurar os URLs anteriores dos registros afetados e verificar as imagens no perfil. Guardar o backup dos URLs antes de editar outros registros.
