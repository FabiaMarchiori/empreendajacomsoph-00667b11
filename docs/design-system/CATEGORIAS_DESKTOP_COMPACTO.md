# Categorias desktop — compactação no Preview 40

Comparação com a revisão anterior do PR #40 (`14799be`). Chromium a 1366 × 768, zoom de 100%, com sessão e contagens de demonstração. A composição passa a usar a largura superior de cada card para posicionar título e arte lado a lado. As etiquetas de quantidade e as setas continuam na faixa inferior, com os mesmos tamanhos e alinhadas pela base dos cards.

| Sidebar | Card anterior | Card atual | Grade | Capturas |
| --- | ---: | ---: | ---: | --- |
| Aberta | 342 × 272 px | 342 × 230 px | 3 colunas | [Antes](categorias-desktop-compacto/1366-antes.jpg) · [Depois](categorias-desktop-compacto/1366-depois.jpg) |
| Recolhida | 408,66–408,67 × 272 px | 408,66–408,67 × 230 px | 3 colunas | [Antes](categorias-desktop-compacto/1366-recolhida-antes.jpg) · [Depois](categorias-desktop-compacto/1366-recolhida-depois.jpg) |

Os 30 pares (15 categorias em cada estado da sidebar) conservaram o mesmo arquivo, a mesma caixa de imagem e o mesmo tamanho da arte ajustada por `object-fit` até 0,01 CSS px. Por exemplo, com a sidebar aberta, Acessórios permaneceu em 234,94 × 156 px e Bolsas em 231,93 × 154 px. Os títulos preservaram DM Sans, 20 px, peso 800, entrelinha de 24 px e a origem superior esquerda. A [tabela de medidas](categorias-desktop-compacto/medidas.csv) detalha cada par.

A verificação de interseção amostrou a opacidade renderizada da arte sobre os retângulos dos textos e controles, incluindo uma margem de 2 CSS px. A amostra final teve zero interseções, inclusive no teste adicional que marcou todas as categorias como NOVA. O arranjo compacto entra quando o contêiner desktop tem ao menos 976 px de largura útil. Em colunas mais estreitas, a composição empilhada anterior preserva a separação. Na sondagem de 1264 e 1270 px com sidebar aberta, aplicar a regra abaixo desse limite fazia a arte de Embalagens cruzar o título.

A Hero coincidiu pixel a pixel nos dois estados desktop de 1366 px. De 320, 375, 402 e 430 px, e em tablet de 768 px, a geometria e os pixels da Hero e da grade coincidiram com a base. O diff funcional contém apenas regras de Categorias condicionadas à media query e à largura do contêiner desktop.

**Skills e verificações.** Impeccable 4.13.1 orientou a revisão de densidade e separação entre título, arte e ações. Sua varredura mecânica de layout retornou zero achados antes e depois. UI/UX Pro Max 2.15.0 orientou o reflow do título e a revisão de hierarquia e espaçamento. Build Vite, TypeScript da aplicação e seis testes de Categorias e identidade oficial passaram.
