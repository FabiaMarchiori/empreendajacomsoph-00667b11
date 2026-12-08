# Identidade oficial — etapa 2, Preview 39

Aplicação restrita à Central de Fornecedores, hub Importadoras 25 de Março, Categorias e 15 listagens. Home aprovada preservada. A direção artística e a paleta não foram reinventadas: Impeccable, UI/UX Pro Max, DESIGN.md, acabamento da Home e os quatro protótipos fornecidos orientaram somente cores, degradês, bordas e iluminação.

## Implementação

- Um arquivo de materiais compartilhado, `suppliers-official.css`, com marinho, framboesa, amora e champagne acetinados, reflexos superiores, iluminação champagne na base, profundidade e sombras de contato.
- Sequências independentes: a distribuição considera linha e coluna em cada dispositivo, evitando vizinhos do mesmo tom. A ordem dos dados permanece intacta.
- Botões “Ver fornecedor” alternam rosa e champagne; etiquetas de quantidade alternam champagne claro, pérola rosada e off-white.
- DM Sans; destaques e navegação ativa com degradê framboesa → champagne → marfim. Ícones inativos brancos, incluindo sidebar mobile aberta e menu inferior. Marca original preservada.
- Produtos, logos originais, mockups, nomes, códigos, contatos, rotas e dados permanecem intactos. WhatsApp mantém verde e Instagram seu degradê original. Sem filtros de recoloração sobre as imagens.
- As 15 Heroes das listagens, a Hero de Categorias e as duas Heroes adicionais da Central/hub foram convertidas para WebP com qualidade 92, sem cortes, distorção ou criação de imagens. Dimensões e SHA256 dos arquivos originais constam no [manifesto](stage2/assets.json).
- O layout existente dos cards dos fornecedores foi preservado. A composição horizontal das Heroes mantém texto vivo à esquerda e produtos à direita, inclusive no mobile. Nenhum menu, funcionalidade, descrição ou contador do protótipo foi reproduzido.

## Escopo e reversibilidade

A marcação `data-supplier-identity` é ativada apenas nas rotas autorizadas por `isOfficialSupplierRoute`. A sidebar mobile usa uma classe própria no portal. Componentes reutilizáveis recebem propriedades visuais opcionais; consumidores fora do escopo continuam com a aparência anterior. Busca global, favoritos globais, detalhes do fornecedor e outras páginas não recebem esta etapa.

Sem mudanças em Supabase, RLS, autenticação, assinaturas, permissões, hooks de dados ou configurações Netlify. Testes de interação usam catálogo de leitura e gravações interceptadas em memória; não gravam favoritos ou dados reais.

## Validação

- TypeScript sem erros; build Vite aprovado.
- 60 testes aprovados: identidade/escopo, cards e diretório, Home, banners, Central e hub.
- Matriz de 66 cenários concluída: todas as 15 categorias em 1366 × 768 com sidebar aberta/recolhida e em 402px; três páginas de entrada nos mesmos estados; larguras adicionais 320/360/375/430/768/1440. Sem erros JavaScript ou transbordamento horizontal.
- Grids de categorias e fornecedores com três colunas desktop e duas nas larguras mobile aprovadas. Exceções estreitas existentes mantidas. Tablet usa duas colunas.
- Verificação final adicional em 12 cenários (320/402/900px), incluindo duas colunas no tablet após os ajustes das Heroes.
- Pesquisa, favoritos, filtro NOVO, ordenação, abertura da sidebar e exclusão das páginas fora do escopo verificados.
- 304 regiões de texto sobre fundos renderizados aprovadas na amostragem de contraste: mínimo 4,5:1 em texto comum e 3:1 em texto grande. A medição não substitui avaliação em aparelhos físicos.
- Comparação antes/depois em nove estados representativos, com amostra de quatro cards por estado: dimensões de cards, produtos e logos preservadas, tolerância inferior a 0,01px para arredondamento; arquivos das imagens e links de contato iguais.
- Home: comparação de geometria, pinturas computadas, imagens e navegação inferior sem diferenças.
- Inspeção visual das capturas desktop/mobile; os números exibidos são resultados do catálogo de leitura usado na validação e permanecem dinâmicos no aplicativo.

## Capturas representativas

| Página | Desktop 1366px | Mobile 402px |
|---|---|---|
| Central de Fornecedores | [Abrir](stage2/central-1366.jpg) | [Abrir](stage2/central-402.jpg) |
| Importadoras 25 de Março | [Abrir](stage2/hub-1366.jpg) | [Abrir](stage2/hub-402.jpg) |
| Categorias | [Abrir](categories-desktop/desktop-closed.png) | [Abrir](stage2/categories-402.jpg) |
| Listagem compartilhada — Bolsas | [Abrir](stage2/bags-1366.jpg) | [Abrir](stage2/bags-402.jpg) |

As exportações mobile longas mantêm 402px de largura e posicionam o menu no final da imagem. Os [viewports reais](stage2/categories-402-viewport.jpg) de 402 × 874 também foram preservados. A listagem possui uma captura representativa, sem exportar todos os fornecedores.

[Evidências responsivas](stage2/responsive-validation.json) · [Contraste](stage2/contrast.json) · [Preservação](stage2/preservation.json)

Somente PR 39 / Deploy Preview 39. Nenhum merge ou deploy de produção realizado. PRs 37 e 38 preservados. Aprovação visual necessária antes de qualquer publicação.

Refinamento posterior exclusivo do desktop de Categorias: [Hero em largura total e cards compactos](CATEGORIES_DESKTOP.md). Mobile preservado.
