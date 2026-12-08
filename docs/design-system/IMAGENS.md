# Imagens necessárias — identidade oficial

Nenhuma imagem é substituída nesta etapa de tipografia. Os protótipos anexados guiam a direção; não são assets prontos para recortar em produção. Solicitar arquivos individuais aprovados, sem textos/counters incorporados, com os mesmos enquadramentos, transparência e sombras de chão. Não usar hue-rotate, pintar ícones por CSS ou substituir 3D por desenho esquemático.

| Prioridade | Arquivo/componente atual | Necessidade para fidelidade |
|---|---|---|
| Obrigatória | `src/assets/home/approved/hero.webp` | Nova composição oficial com raios rosa/champagne, produtos e flor conforme Home aprovada; exportar desktop/mobile sem texto |
| Obrigatória | `src/assets/home/approved/footer.webp` | Ondas rosa e champagne sem ciano; bordas de integração no marinho profundo |
| Obrigatória | `src/assets/importadoras/showcase/categorias-hero.webp` | Sacolas/presente/pin da referência com onda rosa/champagne, sem texto |
| Obrigatória | `src/assets/logo-oficial-cropped.png`, `logo-oficial.png`, `icone-oficial.png` | Novos lockups oficiais rosa/off-white e símbolo S conforme protótipo; arquivo transparente ou vetor oficial fornecido, sem redesenho automático |
| Obrigatória | `src/assets/home/approved/growth.webp` | Gráfico 3D champagne e seta rosa; o atual tem barras turquesa |
| Obrigatória | `src/assets/home/approved/sophShortcut.webp`, `soph.webp` | Soph rosada/champagne e visor da referência. Exportações distintas para atalho e card; não trocar uma pela outra |
| Revisar | `src/assets/home/approved/checklist.webp`, `cnpj.webp` | Pranchetas rosadas da referência; o atual azul não se corrige somente trocando o círculo |
| Revisar | `src/assets/home/approved/identity.webp`, `site.webp` | Telas em rosa/marinho da referência, preservando notebook e proporções |
| Revisar | `src/assets/home/approved/erp.webp`, `pricing.webp` | Interface de gráfico e calculadora rosados/champagne, sem elementos ciano da versão anterior |
| Revisar | `src/assets/home/approved/news.webp`, `boxes.webp`, `cart.webp`, `suppliers.webp`, `brand.webp`, `marketplaces.webp` | Predominantemente compatíveis (rosa/dourado/caixa). Conferir composição com a referência; reutilizar os arquivos atuais se aprovados, sem substituição obrigatória por capricho |
| Revisar por composição | `src/assets/importadoras/showcase/*-320.webp` e `*-640.webp` | Quinze categorias visíveis já têm arte isolada. Acessórios/aviamentos apresentam arranjo diferente no protótipo; pedir versões individuais oficiais se a exigência for reprodução exata. Não exigir recolorir carretéis/têxteis naturais |
| Preservar | Ilustrações de produtos em `src/assets/suppliers/` e `src/assets/importadoras/` | Preservar diversidade, transparência e sombras; classificar eventual arte com fundo/ciano incorporado antes de solicitar substituição |
| Preservar integralmente | `logo_url` e `mockup_url` dos fornecedores | São marcas e dados originais; não redesenhar, recolorir, recadastrar nem migrar Supabase |

## Exportação e conferência

- Hero: arquivo mestre em resolução pelo menos equivalente ao atual (Home ~1916×821), variante mobile com composição própria quando disponível; preferir WebP/AVIF otimizados, sem distorção.
- Ícones/objetos: PNG/WebP transparente, 2× o tamanho visual; preservar a sombra de chão e deixar margem de segurança sem reduzir demais o objeto.
- Categorias: manter variantes 320/640 já utilizadas; não recortar o título dentro da imagem.
- Logomarca principal: arquivos oficiais horizontais e símbolo, legíveis no marinho; não criar menus/notificações porque aparecem na referência.
- Identificar também arte de menu inferior atualmente turquesa/azul se a migração global vier a abranger o shell. Fora da validação inicial.

A luz champagne da base dos cards e os aros podem ser feitos em CSS; raios rasterizados e detalhes coloridos dentro de robôs/telas precisam de arte. A prioridade é substituir arquivos incompatíveis, não refazer todos os produtos. Lista deve ser confirmada visualmente por arquivo antes da futura aplicação.

## Atualização — etapa 1 da Home

O RAR `Imagens da nova paleta site.rar` foi recebido e conferido: 20 PNGs. A Hero, as ondas, os cinco atalhos, os nove ícones de ferramentas e o símbolo S foram otimizados em WebP para a Home. O protótipo foi arquivado como referência; a imagem adicional de carrinho é alternativa e não foi colocada em um novo elemento. O megafone rosa existente foi preservado, pois é compatível e não havia substituto específico no pacote.

A marca horizontal enviada tem letras escuras em fundo transparente. Não foi recolorida, filtrada nem colocada em uma placa sem autorização: a pergunta sobre versão clara ou base champagne está pendente. A logomarca horizontal anterior é mantida temporariamente no cabeçalho mobile, sidebar expandida e rodapé. O S fornecido já é usado na sidebar recolhida, somente na Home.

Os ícones 3D do menu inferior não têm novos arquivos correspondentes no RAR. Foram preservados, sem filtros, e apenas suas superfícies de navegação receberam a paleta. Há detalhes coloridos incorporados nesses PNGs legados; substituí-los fielmente exige novos arquivos oficiais, não SVG improvisado.

Metadados e hashes dos PNGs de origem: `home-assets.json`. Os arquivos de outras páginas e as marcas/dados dos fornecedores não foram modificados.

## Atualização — refinamento da Home

Conforme a instrução posterior de substituir a marca antiga pelos arquivos fornecidos, a marca horizontal foi aplicada na Home com base champagne legível, sem filtros ou redesenho. A pendência anterior está resolvida. O símbolo S continua sendo o arquivo oficial fornecido. As páginas internas mantêm suas marcas anteriores.

Os nove ícones de ferramentas receberam reenquadramento a partir dos mesmos PNGs, com margem segura para a sombra; nenhum produto foi gerado ou recolorido. Medidas em `home-framing.json`. A Hero não foi recortada, reexportada ou alterada.

O menu inferior da Home reutiliza os ícones lineares já existentes na sidebar, em champagne/marinho e rosa no estado ativo. Isso atende à solicitação explícita posterior de eliminar as cores incompatíveis do menu, sem criar destinos ou funções. Os ícones 3D das ferramentas e atalhos são preservados; as páginas internas mantêm os PNGs de navegação anteriores.
