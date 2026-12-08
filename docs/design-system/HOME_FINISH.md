# Home — iluminação final dos cards, PR 39

Refinamento pontual orientado por Impeccable e UI/UX Pro Max: duas camadas radiais no fundo acrescentam reflexo acetinado superior e ponto de luz champagne na base. A linha inferior concentra a luz no centro e desaparece suavemente nas extremidades. A transição interna escurece mais cedo; bordas e sombras internas mantêm intensidade discreta.

Somente `home-official.css` foi modificado no aplicativo. Nenhuma geometria, imagem, texto, rota, menu ou comportamento foi alterado. A Hero permanece igual. Não há alteração de paleta, tipografia ou páginas internas.

## Distribuição preservada

A sequência solicitada no mobile já correspondia às variantes por identidade. Foi confirmada no navegador: marinho/framboesa; champagne/amora; marinho/framboesa; marinho/champagne; Soph marinho em largura total. Desktop conserva sua sequência atual e três colunas.

## Verificação

- Retângulos dos nove cards e imagens idênticos ao estado anterior em desktop 1366 × 768 e mobile 402 × 874.
- Ordem, imagens, Hero e HTML da navegação inferior idênticos.
- Materiais associados à ferramenta permanecem estáveis mesmo após reordenação temporária dos elementos.
- TypeScript sem erros, build Vite aprovado, 33 testes Home/banner aprovados.
- Contraste renderizado: 30 regiões de texto aprovadas (4,5:1 para texto comum, 3:1 para texto grande).
- Inspeção visual das capturas desktop e mobile; cores oficiais e textos marinho nos cards champagne preservados.

[Desktop](home-finish/desktop.png) · [Mobile 402px](home-finish/mobile-402.png) · [Estilos computados](home-finish/computed-styles.json)

A pendência anterior da logomarca com letras claras permanece registrada em HOME_FINAL.md; este ajuste não modifica a arte.

Somente Preview 39, sem merge ou publicação em produção.
