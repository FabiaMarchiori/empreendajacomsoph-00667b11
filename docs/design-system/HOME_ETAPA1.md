# Home — identidade oficial, etapa 1 / Preview 39

> Registro da primeira entrega. O refinamento e a aplicação das logomarcas estão concluídos em [HOME_REFINAMENTO.md](HOME_REFINAMENTO.md), que atualiza as pendências abaixo.

Implementação restrita à Home na branch `codex/design-system-oficial-dm-sans`, PR #39. Protótipo recebido no RAR: [referência](home-reference.webp). Não há novo layout, menu, rota ou funcionalidade. Esta entrega ainda tem a pendência de logomarca horizontal descrita abaixo.

## O que foi implementado

- Hero fornecida, de ponta a ponta no desktop; composição horizontal com texto à esquerda e produtos à direita no mobile. Imagem proporcional, sem filtros de cor; raios rosa/champagne já fazem parte da arte.
- Cinco atalhos com as novas artes 3D; quatro visíveis no mobile, com os tamanhos e a disposição do PR 38.
- Nove ferramentas com os novos arquivos. Sequência do protótipo: **marinho / rosa / champagne; rosa / marinho / rosa; marinho / champagne / marinho**. Três colunas no desktop, duas no mobile e Soph IA em largura total.
- Superfícies acetinadas, aros rosados, bordas e iluminação champagne. Texto marinho nos cards champagne para contraste, conforme DESIGN.md. Nenhum filtro altera as cores ou a nitidez dos produtos.
- Banner de novidades preserva contadores e destino dinâmicos; novo acabamento marinho e botão rosa/amora. O megafone existente é compatível e não foi substituído por imagem inventada.
- Símbolo S fornecido na sidebar recolhida, somente na Home. Fundos, foco, estado selecionado, avatar e menu Mais recebem a paleta apenas nessa rota; ícones 3D existentes do menu inferior são preservados.
- Ondas oficiais novas no rodapé, proporcionais e posicionadas abaixo da região de leitura.
- DM Sans mantida; textos, permissões, estados de verificação e indicadores de acesso não foram substituídos por números ou frases do protótipo.

## Arquivos fornecidos e pendências reais

O RAR tem 20 PNGs. Foram produzidos 19 WebPs: 18 assets (incluindo a logomarca pendente) e o protótipo de referência. A imagem adicional de carrinho é uma alternativa; não foi usada para inventar outro card. O total otimizado, incluindo a referência, é ~1,63 MB. Origens, dimensões, hashes e tamanhos constam em [home-assets.json](home-assets.json).

**Logomarca horizontal pendente:** “EmpreendaJá com” vem em letras escuras sobre transparência; fica ilegível no marinho. A usuária foi consultada para enviar a versão clara ou autorizar uma base champagne discreta. Até a resposta, a marca horizontal anterior permanece no cabeçalho mobile, sidebar expandida e rodapé. O novo símbolo S já foi aplicado. Não houve recoloração artificial, reconstrução do lettering ou placa improvisada.

**Menu inferior:** não vieram substitutos para seus cinco ícones específicos. Mantidos os 3D originais e as rotas, com superfícies atualizadas. Alguns detalhes coloridos/ciano estão nos pixels desses ícones legados; uma reprodução integral exige arquivos oficiais correspondentes. Não substituídos por SVG simplificado.

## Validação

- TypeScript aprovado; 32 testes aprovados (Home e banner), cobrindo destinos, permissões e menu Mais. Warnings legados de React Router/fetchPriority não causaram falhas.
- Build Vite de produção aprovado. Sem publicação em produção; somente Deploy Preview 39.
- 28 cenários únicos de navegador: dez da Home (320, 360, 375, 390, 402, 430, 768, 1366 e 1440px, mais sidebar aberta em 1366), 18 de controle em Categorias e fornecedores. Zero erros JS e overflow horizontal. A rodada final repetiu os dez casos da Home após o acabamento.
- Confirmados: quatro atalhos no mobile, cinco desktop; nove ferramentas, Soph IA em largura total no mobile; área dos cinco controles do menu inferior de aproximadamente 75×74px em 402px; marcadores da identidade ausentes em Categorias e fornecedores.
- Trinta regiões de texto amostradas no desktop passaram no contraste contra a superfície renderizada. Medição por texto real e captura temporária sem letras (não pelo contorno de ícones). Não é certificação de toda a interface nem substitui teste em celular físico/Safari/leitor de tela.
- Transparência dos 16 arquivos RGBA conferida contra o alpha dos originais redimensionados, sem corte da base ou remoção de sombras incorporadas.
- Detector Impeccable: dez avisos em valores legados dos componentes compartilhados (nove cores e um tamanho), preservados fora da Home por escopo. Nenhum aviso nos novos estilos exclusivos da Home; não se trata de dez novas regressões.
- Revisão independente de escopo realizada. Estilos de shell dependem de `data-home-identity="official"`, definido somente quando o pathname é `/`. Nas outras rotas as marcas, menus e cores anteriores continuam.

## Comparação visual

- [Desktop: protótipo e implementação lado a lado](home-stage1/comparacao-desktop.jpg)
- [Mobile: antes e depois](home-stage1/comparacao-mobile.jpg)
- [Captura desktop](home-stage1/desktop.webp)
- [Captura mobile](home-stage1/mobile.webp)

Não foi enviado um protótipo mobile separado no pacote. A comparação mobile usa o estado anterior do PR 39, preservando a organização mobile aprovada no PR 38. As diferenças necessárias em relação ao desenho desktop (quatro atalhos, títulos sem descrições, Soph em largura total) são deliberadas.

As demais páginas, o Supabase, autenticação, assinaturas, permissões e integrações não foram alterados. PRs 37 e 38 e main preservados. Nenhum merge. Aplicação nas demais áreas e publicação em produção dependem de aprovação posterior.
