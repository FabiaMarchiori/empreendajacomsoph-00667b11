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
