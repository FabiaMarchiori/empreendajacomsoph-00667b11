# Perfil premium compartilhado do fornecedor

Componente: `src/pages/importadoras/ImportadorasFornecedor.tsx`.

Rotas existentes, sem alteração:

- `/fornecedores/importadoras-25/fornecedor/:id`: detalhes de todos os fornecedores da área Importadoras 25 de Março, abrangendo as 15 categorias visíveis.
- `/fornecedores/bolsas-mochilas-malas/fornecedor/:id`: o mesmo perfil no módulo Bolsas, condicionado pelo `BolsasProtected` existente. Assinante do Ecossistema continua recebendo a apresentação `BolsasIncluded`; plano exclusivo Bolsas e administração mantêm o acesso existente.

Não há implementação específica por fornecedor. BIG NUNES é somente a referência visual. Os três contatos suportados continuam condicionados aos mesmos campos reais, com os mesmos hrefs, target e rel. Hooks, persistência, autenticação, permissões e histórico não foram modificados.

## Apresentação

- Fundo navy local e iluminação radial suave atrás do logotipo. Curvas SVG superior/inferior removidas na correção posterior; aro e luz circular preservados.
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


## Correção pontual de fundo e responsividade

As curvas foram removidas do JSX e do CSS. Permanecem os gradientes radiais locais, aro, favoritos, nome/categoria e linhas laterais da categoria.

Causa técnica confirmada: a consulta de container entre 701 e 900 px impunha uma coluna, mesmo em viewports desktop. Com sidebar expandida, o conteúdo pode entrar nessa faixa; recolher a sidebar muda novamente o resultado. Diagnóstico anterior a esta correção, zoom/escala 1:

| Viewport CSS | Sidebar | Container útil | Colunas anteriores |
|---|---|---:|---:|
| 1366×768 | Expandida | 1062 px | 3 |
| 1366×768 | Recolhida | 1112 px | 3 |
| 1093×768 | Expandida | 789 px | 1 |
| 1093×768 | Recolhida | 989 px | 3 |

O empilhamento relatado não se reproduziu em 1366 CSS px no ambiente automatizado. O diagnóstico comprova o conflito responsivo, mas não determina a largura efetiva ou a configuração da sessão original da usuária; não se atribuiu a causa ao zoom. Capturas anteriores tinham 1366×900, enquanto a nova validação usa obrigatoriamente 1366×768 e registra a primeira dobra.

Correção: desktop a partir de 1024 CSS px mantém três colunas quando há três contatos, duas quando há dois e uma quando há um. Queries do container ajustam o conteúdo interno; não rebaixam o desktop inteiro para uma coluna. Altura mínima desktop de 132 px, sem limitar texto/endereço real. Tablet usa uma ou duas colunas conforme espaço útil; mobile mantém uma coluna compacta. Perfil Instagram usa quebras nos separadores originais, fonte local legível e balanceamento; retirada a exceção que reduzia os perfis extensos a 11 px no desktop amplo.

Degradês, luzes, cores, ícones, setas, moldura e mídia não foram alterados. Somente dimensões internas responsivas e regras de texto foram ajustadas. Dados, contatos, rotas, favoritos e permissões intactos.

Validação desta correção: 16 testes aplicáveis, TypeScript app/node, lint do escopo e build. Navegador cobre 375/402/430/768/1093/1366/1440/1920 px; desktop 1366×768, 1440×900 e 1920×1080, escala visual 1, ambas as posições da sidebar. Quatro fornecedores reais; um/dois contatos simulados somente no tráfego interceptado. Capturas de primeira dobra e completas, sem escrita no banco. Falhas jurídicas conhecidas permanecem fora do escopo.

### Notebook abaixo de 1024 CSS px

A captura posterior mostrou especificamente o layout de duas colunas: a regra de tablet ainda cobria 900–1023 CSS px, independentemente do dispositivo de entrada. A resolução física e zoom do navegador não determinam sozinhos a largura CSS; a escala do sistema pode reduzi-la. Não foi medida diretamente a configuração do computador da usuária.

Notebook com ponteiro preciso e hover agora mantém três contatos por linha a partir de 900 CSS px; a regra de tablet dessa faixa fica restrita a dispositivos sem hover. A regra normal de três colunas a partir de 1024 px permanece. Em conteúdo estreito, o layout interno adapta ícone/texto/seta sem alterar cores, imagens, links ou o tamanho da seta. Em celulares permanece uma coluna. Nos cards muito estreitos, a seta ocupa a região inferior direita, com espaço reservado no texto da ação.

Validado também com deviceScaleFactor 1,333333 e visualViewport.scale 1 (zoom visual 100%), nas larguras CSS 900/1008/1023/1366, sidebar expandida/recolhida e quatro fornecedores reais. Essa simulação é uma verificação adicional, não uma medição da escala da máquina da usuária.

## Refinamento de proporção e hierarquia dos contatos

Os três cards passam a ter a mesma composição: título (WhatsApp / Instagram / Endereço), informação real e ação. O número, perfil e endereço não foram alterados; somente receberam classes/posição visual consistentes.

Hierarquia atual: título 20 px/700 (18 px na composição de colunas estreitas), informação 16 px/600 e ação 15 px/500. Foram removidas as exceções que reduziam Instagram e endereço a 12 px. Perfis extensos mantêm todos os caracteres, com quebras opcionais nos separadores e trechos longos balanceados; nenhuma reticência ou informação substituta.

Cards com min-height 116 px no desktop e 104 px no mobile, padding 8×10 px, gap interno de 8 px e linhas de texto com gap de 4 px. As linhas do grid usam 1fr para manter os três cards na mesma altura, crescendo conjuntamente somente quando os dados reais exigem espaço. Ícones e setas ficam centralizados na mesma linha; seta de 28 px. Conteúdo amplo usa ícone / texto / seta. Nas colunas mais estreitas, os três compartilham um cabeçalho com ícone, título e seta, seguido da informação e ação, mantendo a legibilidade sem diminuir fontes.

As regras externas de uma/duas/três colunas e a cobertura de notebook com escala de tela foram preservadas. Fundo, degradês, brilho, aro do logo, smartphone, capturas, links e hooks permanecem intactos. As regras antigas e conflitantes de tipografia interna foram retiradas em vez de acumuladas.

Verificação: TypeScript app/node, build e lint do escopo; testes do perfil, vitrine e card de fornecedor. Navegador com quatro fornecedores, sidebar expandida/recolhida, zoom visual 1 e escala de tela 1,333333: larguras CSS 375/402/430/768/900/1008/1023/1093/1366/1440/1920. Conferência de alturas uniformes, mesmas fontes para os três títulos, informações 16 px, ações 15 px e ausência de overflow. Disponibilidade de um/dois contatos simulada somente em respostas interceptadas, sem escrita externa.
