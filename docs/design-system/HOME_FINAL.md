# Home — refinamento final, PR 39

## Resultado

Impeccable (polish/craft floor) e UI/UX Pro Max orientaram a revisão, com a identidade aprovada como limite. Os materiais da Home oficial ficam centralizados em `home-official.css`. As pinturas anteriores ficam restritas a `.home-premium:not(.home-official)`; suas regras geométricas e as regras das páginas internas permanecem preservadas.

Cada ferramenta recebe `data-tool` estável e `data-tool-tone`. A sequência continua: marinho, framboesa, champagne, amora, marinho, framboesa, marinho, champagne, marinho. Não há seleção cromática por posição na Home oficial.

Os nove cards compartilham exatamente as mesmas propriedades computadas de fundo, borda, cor, sombra, filtro e opacidade no desktop e mobile, incluindo as duas camadas de iluminação e a seta. O champagne combina a região clara com cobre derivado de champagne e marinho; texto marinho garante contraste. A iluminação champagne de base, círculos e banner foi refinada. As setas acompanham o material de cada ferramenta.

## Preservação e verificação

- Zero diferenças nos retângulos dos cards e imagens em relação ao estado anterior em 1366 × 768 e 402 × 874; mesmas imagens, Hero e HTML do menu inferior.
- Reordenação temporária dos elementos no navegador mantém a cor por identidade; ordem original restaurada após a verificação.
- Comparação das árvores CSS confirma declarações e ordem das regras não relacionadas à Home intactas nos três arquivos legados.
- TypeScript sem erros; build Vite concluído; 33 testes Home/banner aprovados.
- Matriz de 28 cenários responsivos em Home, Categorias e Fornecedores: zero erros JavaScript e transbordamento; pesquisa e favoritos aprovados com dados isolados, sem gravação real.
- 30 regiões de texto medidas sobre os fundos renderizados: contraste aprovado, mínimo exigido 4,5:1 para texto comum e 3:1 para texto grande. A imagem da marca não integra essa medição.
- Capturas desktop em 1366px, sidebar aberta e recolhida; mobile em 402px. A captura mobile longa mantém as mesmas dimensões do conteúdo e posiciona a navegação no fim da exportação; o viewport de 402 × 874 é fornecido separadamente.

## Pendência de imagem — logomarca

A placa champagne foi removida. O arquivo transparente fornecido aparece diretamente sobre o marinho, sem filtros ou recoloração. As letras escuras têm leitura insuficiente. Foi solicitada uma versão transparente com letras claras; a substituição aguarda esse arquivo, conforme a regra expressa da usuária. Não foi improvisado outro fundo.

## Evidências

- [Desktop recolhido](home-final/desktop-closed.png)
- [Desktop expandido](home-final/desktop-open.png)
- [Mobile 402px](home-final/mobile-402.png)
- [Viewport mobile](home-final/mobile-402-viewport.png)
- [Comparação com o protótipo](home-final/comparacao-prototipo.jpg)
- [Estilos computados e invariantes](home-final/validation-styles.json)
- [Contraste renderizado](home-final/contrast.json)

Somente preview. Nenhum merge, deploy de produção ou alteração de dados/Supabase.
