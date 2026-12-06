# Perfil premium compartilhado do fornecedor

Componente: `src/pages/importadoras/ImportadorasFornecedor.tsx`.

Rotas existentes, sem alteração:

- `/fornecedores/importadoras-25/fornecedor/:id`: detalhes de todos os fornecedores da área Importadoras 25 de Março, abrangendo as 15 categorias visíveis.
- `/fornecedores/bolsas-mochilas-malas/fornecedor/:id`: o mesmo perfil no módulo Bolsas, condicionado pelo `BolsasProtected` existente. Assinante do Ecossistema continua recebendo a apresentação `BolsasIncluded`; plano exclusivo Bolsas e administração mantêm o acesso existente.

Não há implementação específica por fornecedor. BIG NUNES é somente a referência visual. Os três contatos suportados continuam condicionados aos mesmos campos reais, com os mesmos hrefs, target e rel. Hooks, persistência, autenticação, permissões e histórico não foram modificados.

## Apresentação

- Fundo navy local, luz radial e curvas SVG decorativas com gradiente, faixa difusa e `pointer-events:none` atrás do conteúdo.
- Logo original centralizado, aro CSS luminoso, imagem `contain` exclusivamente no perfil e fallback original inalterado. Favoritos continuam no mesmo callback/ID e com aria-pressed.
- Nome e categoria reais; linhas decorativas laterais; botão Voltar com rótulo e histórico original.
- Contatos verde, magenta e azul: quatro camadas de gradiente, luz radial e superfície inferior, bordas iluminadas, divisória e seta translúcida. O ícone WhatsApp usa o mesmo path de marca já presente nos cards. Sem novos assets.
- Seletor `.supplier-profile.supplier-profile--premium` dá prioridade local sobre o acabamento antigo de `premium-vibrant.css`, que permanece intacto.
- Moldura CSS metálica/navy de até 404 px. A captura conserva src, proporção e conteúdo integral; `contain`, altura automática e padding branco protegem os cantos do conteúdo dentro da moldura arredondada. Não há notch, câmera, horário, status ou navegação sintética. Sem captura, continua o estado vazio existente e não há moldura.
- Três contatos por linha em conteúdo amplo; uma coluna em conteúdo estreito; nenhum seletor ou breakpoint externo alterado.

## Validação

Build, TypeScript app/node, lint dos TS/TSX alterados e 16 testes passaram (perfil, vitrine e card de fornecedor). Os testes cobrem as duas rotas, histórico de ambas as áreas, favoritos ativo/inativo, URLs exatas, mídia original, estados ausentes/carregamento/erro, fallback e contatos incompletos. As falhas jurídicas e pendências globais de lint já documentadas permanecem fora do escopo.

Navegador local: 16 cenários, quatro fornecedores reais em 375/430/768/1366 px:

- BIG NUNES, ID 4 — Papelaria Fofa, logo/mídia/contatos.
- 123ÚTIL, ID 493 — Utilidades Domésticas, sem logo nem mídia.
- LUIZA BOLSINHAS/ZS FACTORY, ID 68 — Bolsas, nome e endereço extensos.
- LS SAFIRAS, ID 396 — Bolsas, perfil Instagram extenso e captura com outra proporção/resolução (255×536, preservada; BIG NUNES 983×1907).

Verificados: nomes/categoria reais, condicionais, originais da mídia, quatro gradientes ativos por contato, ausência de overflow, favoritos alternando e retorno por histórico. Links externos abertos em abas de teste interceptadas; rota do módulo Bolsas conferida com plano de teste apropriado. Nenhuma mensagem ou escrita externa. O snapshot real não contém contatos parciais; esses cenários foram verificados pelos testes do componente, sem inventar registros de produção.

Preservação da vitrine: comparação automatizada antes/depois em 375/768/1366 px — 45 cards com resultados idênticos de geometria, backgrounds, nomes, imagens, contadores e selos. As sete categorias ocultas permanecem ocultas. Nenhum arquivo de categorias/listas, card compartilhado ou asset foi alterado.

Desempenho: nenhuma dependência ou requisição de imagem adicional; mídia mantém lazy loading e arquivo original. Apenas gradientes, sombras e duas curvas SVG leves. Sem animações contínuas. Conteúdo e controles com nomes acessíveis e foco visível; favoritos de 44 px ou mais; cada contato inteiro é o alvo clicável. Resolução baixa de algumas capturas é uma limitação da fonte original, não foi gerada substituta.

Capturas completas podem ocultar o menu fixo exclusivamente durante a captura, para não encobrir a imagem no meio da página longa. Capturas de viewport mostram o menu original presente, sem duplicação.

Sem merge ou publicação em produção. PR #36 Draft, preview-36.
