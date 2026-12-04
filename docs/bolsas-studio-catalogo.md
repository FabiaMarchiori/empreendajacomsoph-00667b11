# Cards premium compactos — PR #36

Escopo exclusivo: `/fornecedores/importadoras-25/categoria/bolsas-mochilas-e-malas`.

## Estrutura interna única

O componente mantém os mesmos elementos de identidade, produto e ações. O CSS agora define áreas Grid fixas para identidade/produto e ações. Dentro da identidade, logo e nome/código ficam sempre lado a lado, inclusive em telas estreitas. Foram removidos o tratamento por comprimento de nome e todas as regras que deslocavam nomes para baixo do logo.

Nomes: Plus Jakarta Sans, 14 px, peso 700, entrelinha 1,23, até três linhas. Palavras são mantidas inteiras quando cabem; tokens excepcionalmente longos recebem reticências dentro da coluna. O texto original permanece integral no DOM, `aria-label` e `title` do nome/card. O código vem imediatamente abaixo do nome. Nomes e códigos não alteram a altura do card nem o posicionamento do produto ou das ações.

Cards normais: 168 px de altura, contra 208 px anteriores no desktop (redução de 19,2%). Mobile: 168 px contra 198 px (15,2%). Em grades estreitas com sidebar aberta, o card usa 200 px e duas linhas de ações, contra 290 px anteriores, para preservar controles legíveis. Todas as alturas são uniformes na mesma resolução.

A grade da página, espaçamentos, pesquisa, filtros, ordenação, Hero e navegação foram preservados: 3 colunas desktop, 2 tablet, 1 mobile.

## Logos, botões e iluminação

- Logos originais, moldura externa uniforme de 60 px (48 px nas colunas estreitas), borda única de 2 px e brilho suave na cor do card. Nenhuma recoloração dos logos.
- Botão turquesa: aparência de 34 px de altura. Área clicável de 36 px desktop e 44 px mobile; ícones também mantêm 44 px de altura de toque no mobile.
- Os destaques por cor usam valores RGBA explícitos, sem depender de `color-mix`, para manter os degradês compatíveis com navegadores anteriores.
- Seis camadas de fundo com variáveis explícitas para violeta, turquesa, magenta, esmeralda, azul e coral: base linear, luz superior, luz localizada atrás do produto, escurecimento lateral/inferior e superfície iluminada.
- Superfície e contato são independentes da imagem, com pseudo-elementos sem captura de eventos. As sombras incorporadas e o `object-fit: contain` são preservados.
- A Hero mantém o arquivo original e a composição, recebendo somente iluminação difusa por CSS.

## Imagens e compatibilidade

O acervo aprovado continua com 40 artes/80 variantes WebP, todas com os hashes anteriores intactos. Não houve regeneração, recorte, distorção ou recoloração de arquivos. Após revisão das vistas frontais/oblíquas já tratadas, não foi aplicado espelhamento global nem inversão que pudesse comprometer ferragens/detalhes dos produtos.

Os 16 mapeamentos confirmados usam IDs e chaves de imagem estáveis. As outras 15 imagens foram mantidas; JM CRIANCAS passa para `36_mochila_escolar_azul_rosa.webp`, e FERNET permanece com `34_mochila_escolar_amarela.webp`. Relação completa: `bolsas-mapeamento-16.md`.

A seleção visual também foi revisada para IDs cujos nomes cadastrados mencionam expressamente Bolsas/Mochilas/Malas. Isso evita, por exemplo, uma mala em SILVIA MOCHILAS ou uma bolsa em ALEX MALAS; não cria uma especialidade comercial nem afirma estoque de um modelo. Relação de alterações: `bolsas-coerencia-visual.md`. Os demais registros continuam com ilustrações genéricas da categoria, sem descrições inventadas.

As associações já aprovadas e compatíveis são preservadas por ID em `bags-approved-artwork.ts`; somente JM CRIANCAS e os vínculos incompatíveis são revistos. A atribuição continua determinística, calculada pelo catálogo completo e preservada por fornecedor durante busca, filtros e ordenação. As imagens fixas próximas têm prioridade na distribuição, evitando que outro card receba antecipadamente a mesma imagem. A distribuição de cores evita repetições nas distâncias 1/2/3 e reduz sequências de rosa/violeta, mantendo os tons aprovados.

## Validação

- 43 testes pertinentes de apresentação, acessibilidade de nomes, mapeamentos, compatibilidade, busca, contatos, favoritos, logos, novidades/30 dias e perfil.
- Build, TypeScript app/node e ESLint dos componentes alterados.
- Navegador com todos os 72 fornecedores: nomes à direita dos logos, mesma posição inicial, até três linhas, códigos livres das ações, altura uniforme, fontes novas carregadas, sem overflow ou IDs duplicados.
- Resoluções 320, 390, 430, 768, 1008, 1366 e 1440 px; desktop 1366×768/1440×900, sidebar expandida/recolhida e toque.
- Catálogo real obtido anteriormente por leitura; autenticação e favoritos isolados no navegador, sem conta real ou escrita no banco.
- Verificador atual: `scripts/verify-bags-premium-layout.mjs`. Os scripts dos estágios anteriores documentam os critérios vigentes naqueles commits.

Sem alteração de APIs, banco, autenticação, permissões, assinaturas, integrações, Home, Central ou outras categorias. Sem merge ou produção.
