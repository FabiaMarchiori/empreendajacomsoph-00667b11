# Avaliação visual de estúdio — somente dois cards

Base desta etapa: preview-36, commit `84e23d7`.

## Escopo exato

Somente os dois primeiros fornecedores da categoria Bolsas, Mochilas e Malas em ordem alfabética no catálogo completo. Os IDs são selecionados antes de busca, filtros e ordenação; o teste não migra para outros fornecedores ao pesquisar ou ordenar. Primeiro card: bolsa rosa/magenta. Segundo: mala rose gold/turquesa. Nomes, códigos, logos e contatos continuam vindo dos dados cadastrados. Não há registro, descrição ou loja fictícia no aplicativo.

Não foi alterada a Hero, a grade, os espaçamentos, a proporção dos demais cards ou o acabamento dos outros fornecedores. As novas regras exigem `data-studio-test`, presente em no máximo dois cards e somente nesta categoria. Não houve alteração em Supabase, hooks, banco, autenticação, permissões ou integrações.

## Imagens e sombra nativa

PNGs completos copiados byte a byte, sem otimização destrutiva, corte, remoção de margens, máscara, fundo ou alteração de cores. A sombra incorporada na base foi preservada integralmente.

| Original | Dimensões RGBA | SHA-256 original e aplicado |
| --- | --- | --- |
| Bolsa Rosa Quiltada com Detalhes Dourados-2.png | 1278 × 1230 | 90c71d0d56f90c131cc83917450e0f38a9226e705ae48c4c388ea71afb2ab311 |
| Mala Rose Gold com Rodas Giratórias-1.png | 1186 × 1327 | d15e8c1a648d4d3026378cbef043491874c9f56dafd6eb184b5fdcbac899130d |

Área à direita com 44% da largura do card; imagem com caixa de 94% da altura reservada, object-fit contain e alinhamento inferior. A silhueta mantém sua proporção natural. Os novos PNGs não recebem os filtros de saturação/contraste da coleção geral: usam a iluminação de origem e apenas uma sombra projetada discreta.

## Superfície e iluminação

Três camadas: degradê linear principal, radial atrás do produto e iluminação elíptica horizontal na base. Magenta #B82783 → #70245F → #24152F; turquesa #008FA4 → #075466 → #082331. Pseudo-elementos elípticos com bordas transparentes e blur criam contato escuro e luz difusa; sem plataformas sólidas ou círculos de contorno. Aros rosa/turquesa preservam os logos originais.

## Verificação

- Build, TypeScript app/node, lint e testes específicos.
- Suíte pertinente: 198 aprovados, nove ignorados, mantendo a exclusão jurídica preexistente de `src/legal/legal.test.tsx`.
- Comparação de HTML, fundo, aro, filtro, largura e altura dos 70 cards não experimentais das fixtures em 390/430/1366/1440. Todos idênticos à versão anterior.
- Capturas aproximadas dos dois cards e da página, com comparação direta à referência visual fornecida anteriormente. 320 px e tablet também verificados para overflow.
- Mesmos dois IDs após busca, ordem inversa e filtro de favoritos; favorito após recarregar e perfil preservados. Nenhuma escrita real: fixtures isoladas e todo tráfego Supabase interceptado nos testes.

Reprodução: `scripts/verify-two-studio-cards.mjs`, com `NEWS_PREVIEW_URL`, `NEWS_ARTIFACTS` e `STUDIO_BASELINE` (diretório dos snapshots capturados antes da alteração). Os snapshots integram os artefatos de validação, não o aplicativo.

Aguardar aprovação visual antes de replicar o acabamento. PR permanece Draft; sem merge ou publicação em produção.
