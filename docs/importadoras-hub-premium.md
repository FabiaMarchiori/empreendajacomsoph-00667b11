# Central premium de Importadoras 25 de Março

Rota real: `/fornecedores/importadoras-25`, em `ImportadorasHub.tsx`, com o `EcosystemProtected` existente. Mesmos hooks, cálculos e destinos; sem alterar consultas, contagens, permissões, dados ou favoritos.

## Arquivos fornecidos e associação

| Destino | Arquivo original |
|---|---|
| Hero | Compras Rosa em Luz Neon.png |
| Indicador Categorias | Ícone 3D de camadas em vidro neon turquesa-1.png |
| Indicador Importadoras | Ícone de Loja Azul Neon-2.png |
| Indicador Favoritos salvos | Coração de vidro rosa brilhante-3.png |
| Explorar Categorias | Cesta roxa com sacolas coloridas-1.png |
| Buscar Importadoras | Lupa Dourada e Caixas de Envio-2.png |
| Meus Favoritos | Coração Magenta com Estrela Dourada Glossy-3.png |
| Voltar para Central | Seta Curva Rosa Brilhante-4.png |

`Central Neon de Fornecedores,Moda.png` foi usado exclusivamente como referência. O arquivo adicional `Estilo Rosa com Perfume e Acessórios.png` não foi necessário: foi aplicada a Hero panorâmica completa que corresponde ao protótipo. Nenhum arquivo obrigatório ausente. As instruções do complemento prevalecem sobre a sugestão inicial de SVG nos indicadores: os três usam as imagens fornecidas, sem versões simplificadas.

WebP **lossless**: Hero em resolução nativa 2171×724; sete imagens com variantes 320/640. Total 15 arquivos, 2.843.424 bytes. Alfa e RGBA conferidos byte a byte após redimensionamento; Hero comparada integralmente ao RGB original. Sem recoloração, filtros, alteração de opacidade ou deformação dos produtos. Hashes, origem e dimensões em `importadoras-hub-premium-assets.json`.

## Composição e isolamento

Novo CSS restrito a `.importadoras-hub.importadoras-hub--premium`. CSS antigo, estilos globais, SupplierNews compartilhado e outras páginas não foram modificados. A prioridade local supera os acabamentos antigos sem mudar sua aplicação em outras áreas.

- Hero panorâmica com produtos à direita, textos reais independentes, barra turquesa e título em branco/turquesa. Máscara suave na extremidade vazia integra a imagem ao navy. Em telas estreitas a composição se reorganiza abaixo do texto; somente a área vazia do fundo pode ficar fora da janela, mantendo os produtos completos e proporcionais.
- Seis camadas de background: superfície luminosa acima da sombra inferior, escurecimento gradual, vinheta nas extremidades, iluminação focal atrás da arte, luz superior e degradê estrutural. Pseudo-elementos independentes nas bordas superior/inferior, com núcleo claro e dissipação. Sombra de contato e luz ambiente adicionais nos produtos. Famílias turquesa, azul, violeta e magenta.
- Banner de novidades com as mesmas contagens e Link existentes, CTA perolado #E7F6FC/95% e texto #0B3045. Hidden quando `hasNews` é falso, como antes.
- Três indicadores usam os PNGs fornecidos, divisor e números dinâmicos em destaque. A nota sobre contagem de registros e repetições foi preservada literalmente.
- Comece por aqui com as mesmas três orientações; círculos e separadores com núcleo luminoso. Quatro botões de navegação reais, descrições originais e setas em pérola azulada.
- Três indicadores por linha; dois acessos por linha no desktop, um nas áreas estreitas; orientação empilhada no mobile. Regras antigas de grid-rows mobile foram explicitamente reinicializadas para evitar que os títulos escapassem do card.

## Dados e funcionamento

`categories?.length ?? 0`, `suppliers?.length ?? 0` e `favorites?.length ?? 0` permanecem intactos. SupplierNews usa o mesmo `useNovidades` e a mesma janela de recência. Não há números de protótipo fixados no código.

Destinos preservados:

- Categorias: `/fornecedores/importadoras-25/categorias`.
- Busca: `/fornecedores/importadoras-25/busca`.
- Favoritos: `/fornecedores/importadoras-25/favoritos`.
- Central: `/fornecedores`.
- Novos fornecedores: `/fornecedores?novos=1`.

Nenhuma alteração no ocultamento das sete categorias ou nos registros. Estados iniciais de contagens zero e banner condicional preservados. Favoritos somente lidos pelo componente, sem estado paralelo ou gravação adicional.

## Validação

Build, TypeScript app/node, lint dos três TS/TSX do escopo e 27 testes passaram (Hub, SupplierNews, vitrine, perfil e card de fornecedor). Aviso preexistente de chunk >500 kB. Pendências jurídicas e lint global conhecidos fora do escopo; nenhum arquivo dessas áreas alterado.

Navegador: 320/375/430/768/1008/1366/1440 CSS px, com 1366×768 e escala/zoom visual 1. Três indicadores, sete imagens individuais, nenhum SVG nos indicadores, `contain`/filtro nenhum, seis gradientes computados e luzes nas duas bordas. Sem overflow horizontal ou títulos fora dos cards. Desktop com sidebar expandida/recolhida. Os quatro destinos, foco/teclado, link de novidades, favoritos dinâmicos e ausência do banner quando não há novidades foram exercitados com respostas interceptadas.

O snapshot real possui 15 categorias visíveis e 422 registros, sem deduplicação. As capturas iniciais usam conta de teste sem favoritos; a atualização para dois favoritos usa somente IDs reais nas respostas interceptadas. Nenhuma escrita no Supabase ou envio de mensagem.

Preservação: comparação exata de 30 cards de Categorias em 375/1366 px com a versão anterior — mesmos dados, dimensões, imagens e estilos. Perfil do BIG NUNES verificado em 375/1366 px: três contatos com as mesmas fontes 20/16/15, mesma altura entre eles, quatro camadas de contato e ausência de curvas, sem overflow. Componentes de perfil, listas, Heroes, imagens, Home, Central principal, sidebar, cabeçalho, menu e rodapé compartilhados intactos.

Sem dependências novas, apenas arquivos locais. Hero com dimensões intrínsecas e sete imagens responsivas; cards com lazy loading. Não se publicou benchmark de rede/aparelhos.

PR #36 Draft, branch `codex/bolsas-premium-prototipo-v2`. Sem merge ou publicação em produção. Aguarda aprovação visual.
