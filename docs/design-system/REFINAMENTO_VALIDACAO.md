# Validação do refinamento final

Base visual `4c3da00`. A branch `codex/refinamento-final-layout-performance` foi revisada no [PR #40 em rascunho](https://github.com/FabiaMarchiori/empreendajacomsoph-00667b11/pull/40). As capturas são do Chromium a 100%, com sessão e fornecedores fictícios. Os contadores iguais a oito refletem esse catálogo controlado.

## Matriz geométrica

As nove condições incluem 1366 × 768 e notebook de 960 px com sidebar aberta e recolhida, tablet de 768 px e mobile de 320, 375, 402 e 430 px. Foram avaliadas a tela de Categorias e as 15 listagens em cada condição. No total foram 144 cenários e 1.215 pares de imagens antes/depois. A largura e a altura da caixa e da imagem ajustada por `object-fit` coincidiram em todos os pares, à precisão de 0,01 CSS px. As fontes de imagem, a grade e as dimensões dos logotipos, contadores, setas e botões conferidos também coincidiram.

A verificação de interseções usou os limites renderizados da imagem ajustada, inclusive sua área transparente, e os retângulos dos textos e controles. Na amostra final, nenhuma arte ocupou o espaço medido de título, nome, código, legenda, logo, selo, botão ou contato. Nenhum cenário apresentou transbordamento horizontal. A [planilha de geometria](refinamento-final/geometria.csv) registra o antes e o depois por rota e viewport.

Em Categorias, a altura foi determinada pela composição comum de título, arte e ações. Na matriz, o desktop a 1366 px passou de 200 para 272 px e o mobile de 375 a 430 px manteve 224 px. Nos cards de fornecedores com colunas mais estreitas, o nome e o código ocupam uma faixa própria, enquanto a altura disponível para a arte permanece fixa. Nenhum nome da amostra ficou abaixo de 11,8 px.

O contraste da legenda transparente foi medido em 32 cards de Bolsas e Bijuterias a 1366 e 402 px. Para amostrar o fundo composto, foi ocultada temporariamente apenas a tinta do texto no navegador de teste. As 32 amostras superaram 4,5:1, com mínimo de 5,39:1.

## Capturas antes e depois

| Tela | 1366 × 768, sidebar aberta | 1366 × 768, sidebar recolhida | Mobile 402 px |
| --- | --- | --- | --- |
| Categorias | [Antes](refinamento-final/antes/categorias-1366.jpg) · [Depois](refinamento-final/depois/categorias-1366.jpg) | [Antes](refinamento-final/antes/categorias-1366-recolhida.jpg) · [Depois](refinamento-final/depois/categorias-1366-recolhida.jpg) | [Antes](refinamento-final/antes/categorias-402.jpg) · [Depois](refinamento-final/depois/categorias-402.jpg) |
| Bijuterias | [Antes](refinamento-final/antes/bijuterias-1366.jpg) · [Depois](refinamento-final/depois/bijuterias-1366.jpg) | [Antes](refinamento-final/antes/bijuterias-1366-recolhida.jpg) · [Depois](refinamento-final/depois/bijuterias-1366-recolhida.jpg) | [Antes](refinamento-final/antes/bijuterias-402.jpg) · [Depois](refinamento-final/depois/bijuterias-402.jpg) |

## Sidebar e testes

- A sidebar desktop manteve o estado recolhido em navegação consecutiva pela Home, Central, Importadoras e Categorias. A primeira montagem e a recarga leram o estado gravado. Após expandir manualmente, a preferência expandida também sobreviveu à recarga.
- A 402 px, a sidebar mobile abriu e fechou independentemente do cookie desktop. O menu inferior permaneceu visível.
- Build Vite e ambas as checagens TypeScript passaram. O Vitest repetiu 270 aprovados, 9 ignorados e 2 falhas jurídicas conhecidas. O Playwright jurídico repetiu 28 aprovados e 2 falhas conhecidas no placeholder da Soph. O ESLint repetiu 25 erros e 13 avisos. Esta rodada usou o conjunto já instalado pelo `bun.lock`. A divergência entre manifest e lockfile npm e a dependência ausente da configuração padrão do Playwright permanecem na base.

## Skills aplicadas

- **Impeccable 4.13.1.** O comando `context` carregou o DESIGN.md e confirmou a direção de refinamento de uma interface existente. Os guias de layout, acabamento e auditoria embasaram a reserva de espaço, o alinhamento e a avaliação em viewport real. O detector mecânico foi executado e apontou também CSS legado fora dos tokens oficiais. A aparência efetiva foi conferida no Chromium, onde as rotas oficiais mantêm DM Sans e os materiais aplicados.
- **UI/UX Pro Max 2.15.0.** A consulta local confirmou DM Sans e retornou diretrizes de hierarquia tipográfica, reflow, contraste e espaçamento entre controles. A aplicação foi verificada nas nove condições acima e nas amostras de contraste. Nenhum hook foi habilitado.

Ver também a [auditoria diagnóstica de desempenho](REFINAMENTO_AUDITORIA_DESEMPENHO.md).
