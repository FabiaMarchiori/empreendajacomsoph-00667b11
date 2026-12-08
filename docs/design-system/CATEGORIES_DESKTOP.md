> Atualização: o critério desktop foi ampliado para notebooks de 900px com mouse/trackpad. Consulte [DESKTOP_GRIDS.md](DESKTOP_GRIDS.md) para a correção e validação atuais.

# Categorias — refinamento exclusivo do desktop, Preview 39

Alteração limitada a `suppliers-official.css`, dentro de `@media(min-width:1024px)` e somente no namespace da página de Categorias.

- Limite antigo de 1280px removido no desktop. Hero ocupa toda a largura da área de conteúdo, com quadro 16:5, título e descrição à esquerda e produtos à direita. Imagem original preservada, sem distorção; enquadramento central mantém os produtos visíveis.
- Três colunas preservadas com sidebar aberta/recolhida.
- Cards de 224px para 200px, com menos padding e área das imagens de 80% da largura e 156px de altura. A composição ganha presença visual sem novos arquivos de imagem.
- Largura reservada aos títulos ajustada para separá-los dos produtos; tipografia original preservada.
- Conteúdo, contadores, etiquetas, botões, destinos, ordem, alternância cromática, degradês e iluminação superior/inferior preservados.

## Verificação

Desktop conferido em 1366px (sidebar aberta/recolhida) e 1440px. Build Vite aprovado; três testes do escopo/distribuição aprovados. Comparação das pinturas computadas confirma os mesmos materiais e sombras. Amostragem de contraste aprovada em 90 regiões de texto, considerando os dois estados da sidebar.

**Mobile intacto:** em 320, 402 e 430px, as métricas e propriedades computadas dos cards e elementos permaneceram iguais. As capturas de viewport antes/depois também são idênticas pixel a pixel. As regras novas não se aplicam ao mobile ou tablet.

[Desktop — sidebar recolhida](categories-desktop/desktop-closed.png) · [Desktop — sidebar aberta](categories-desktop/desktop-open.png) · [Validação](categories-desktop/validation.json)

Nenhum componente, funcionalidade, imagem ou outra página alterado. Somente PR 39; sem merge ou publicação em produção.
