# Buscar Importadoras e Meus Favoritos

Escopo: apenas `/fornecedores/importadoras-25/busca` e `/fornecedores/importadoras-25/favoritos`, no PR 36. Sem merge ou publicação em produção.

Reutiliza `CategorySupplierCard`, `SupplierLogo`, `useSupplierNameFit`, `NewBadge`, os estilos premium originais e os mapeamentos de `category-presentation`. `directory-presentation` resolve imagens e cores contra o catálogo completo de cada categoria, mantendo a associação ao pesquisar ou salvar um subconjunto. Categorias sem arte aprovada mantêm `SupplierCircle`, o fallback existente, sem inventar imagens.

Os dois cabeçalhos compartilham `SupplierDirectoryHeader`. A onda existente da Home é reutilizada no cabeçalho e no rodapé, com CSS limitado às duas páginas. Não há alteração no Footer global. Busca, agrupamento por nome, ordenação, filtro novos, seleção e persistência de favoritos usam os hooks e regras anteriores.

`SupplierDirectoryGrid` mantém três trilhas desktop e duas mobile, inclusive com poucos resultados. Cards distantes da tela são montados ao se aproximarem do viewport, reservando seu espaço; imagens mantêm o carregamento lazy original. Nenhuma paginação ou fornecedor foi removido.

## Validação

- Build Vite e TypeScript app/node aprovados; aviso já existente de tamanho de chunk.
- ESLint dos arquivos de implementação sem erros ou avisos.
- 51 testes aprovados: cards e apresentação compartilhada, Home, Central e hub de Importadoras.
- Chromium a 100%: 1920×1080, 1440×900, 1366×768 e 1280×800, sidebar aberta/recolhida; mobile 360×800, 375×812, 390×844, 402×874 e 430×932. Total: 26 combinações das duas páginas. Colunas corretas, sem overflow horizontal.
- Busca por código, ausência de resultados e remoção de favorito/contador verificadas no navegador.
- Navegador usa interceptação isolada com snapshot de catálogo e favoritos locais de teste. Não escreve em Supabase nem em informações reais da usuária.
- Capturas da implementação, sem mockup, em `/workspace/artifacts/directory` e `/workspace/artifacts/directory-final`.

Home, Central, categorias, cards originais, perfis, shell, banco, autenticação e permissões não foram modificados.
