---
name: EmpreendaJá com Soph
description: Identidade oficial aprovada; Home e fornecedores em validação no Preview 39.
colors:
  navy-deep: "#081421"
  navy-satin: "#26384E"
  raspberry: "#ED527F"
  blackberry: "#8C3057"
  rose-satin: "#E8899B"
  copper-champagne: "#D4A57E"
  champagne-light: "#F2D9C4"
  rose-pearl: "#F7E4EA"
  off-white: "#FAF7F3"
typography:
  display:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  body:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: "12px"
  card: "24px"
spacing:
  unit: "4px"
  group: "12px"
  section: "24px"
components:
  button-pink:
    backgroundColor: "{colors.raspberry}"
    textColor: "{colors.navy-deep}"
    rounded: "{rounded.control}"
    height: "44px"
  button-champagne:
    backgroundColor: "{colors.copper-champagne}"
    textColor: "{colors.navy-deep}"
    rounded: "{rounded.control}"
    height: "44px"
---
# Design System oficial — EmpreendaJá com Soph

## Overview

**Direção: premium comercial, acetinado e acolhedor.** A identidade foi definida pela usuária; não há escolha de nova paleta ou fonte nesta documentação. Categorias é a referência principal de equilíbrio cromático; Home é a referência de composição complementar. A estrutura funcional e os ajustes mobile seguem o PR 38.

**Estado de implementação:** a Home aprovada permanece preservada. Na etapa 2, a identidade é aplicada em preview à Central de Fornecedores, ao hub Importadoras 25 de Março, à página de Categorias e às 15 listagens autorizadas. A marca e o símbolo S originais permanecem em uso. As demais páginas, dados e permissões não recebem a nova identidade. Sem publicação em produção; ver `docs/design-system/STAGE2.md`.

Os valores exatos aprovados estão no frontmatter. Valores adicionais de neutros, escala, sombras e iluminação são especificações técnicas derivadas para reprodução dos protótipos, sujeitas à validação visual na futura aplicação. A fonte oficial é uma única família; outras combinações sugeridas por ferramentas não têm autoridade sobre este arquivo.

## Colors

**Regra do equilíbrio.** Alternar superfícies marinho, amora, rosa e champagne conforme a referência de Categorias; não transformar todos os cards em rosa ou todos em marinho. A referência exibe mais bases marinho e intercala os acentos. A sequência de 15 posições está em `docs/design-system/tokens.json`; é uma tradução da referência, não reordena categorias ou fornecedores. Para catálogos extensos, definir o tom por chave estável e verificar vizinhança visual; preservar lógica atual até aprovação específica.

**Regra da ação alternada.** Categorias e fornecedores alternam botões rosa e champagne; outras páginas têm avaliação individual. Não colorir WhatsApp/Instagram ou semântica de erro automaticamente com cores de marca. As etiquetas de quantidade usam champagne claro, pérola rosada ou off-white, com texto marinho profundo. NOVA/NOVO preservam texto e significado; contadores são dinâmicos, nunca copiados dos números ilustrativos do protótipo.

**Regra do contraste real.** Texto pequeno exige 4,5:1; grande exige 3:1; limites/foco funcionais precisam de 3:1 quando aplicável. Branco sobre rosa framboesa puro e champagne não atende texto comum. Usar texto marinho nos botões claros; texto off-white sobre amora ou região escura do degradê. Nos cards champagne, preservar uma área escura sob texto branco ou usar marinho. Halo ou text-shadow não substitui contraste. Ver `contrast.json`.

## Typography

DM Sans normal variável, pesos 400–800, arquivos WOFF2 locais Latin e Latin Extended; licença SIL OFL. Texto: 400; rótulo: 500; ação: 600; título: 700; destaque: 800. A escala oficial reutilizável, entre 12 e 48px, está em `tokens.json`. Títulos responsivos podem herdar clamps maiores existentes da Home; não aumentar ou diminuir agora.

A validação inicial troca somente a família e preserva tamanhos, pesos (inclusive 750), line-height, tracking e ajustes mobile do PR 38. Não impõe a nova escala aos cards existentes. Nome de fornecedor quebra entre palavras completas e mantém o ajuste individual existente. Não cortar nomes para compensar uma fonte. Legendas atuais abaixo de 12px são dívida registrada, não padrão a replicar. Números financeiros usam alinhamento tabular quando o componente já solicitar.

## Layout

Preservar componentes, rotas, filtros, menus e hierarquia existentes. Nenhuma navegação nova do desenho será criada. Ritmo reutilizável de 4px com grupos de 8/12/16px, separação de 24/32px e seções de 48px; os valores não são aplicados nesta etapa.

Manter breakpoints atuais: 768px para transição do shell e 1024px para desktop nos grids correspondentes. Categorias: três colunas no desktop, duas no tablet, configuração mobile atual preservada. Fornecedores premium: três desktop, duas tablet, duas mobile a partir de 375px; a coluna única de 320/360px permanece. Não forçar duas colunas onde nomes e controles perdem legibilidade.

Home mobile do PR 38 mantém texto curto, banner compacto, quatro atalhos, ferramentas em duas colunas sem descrições e Soph IA em largura total. Desktop mantém cinco atalhos e nove ferramentas. Validar 1366×768 com sidebar aberta/recolhida, 1440×900, tablet e 320/360/375/390/402/430px; zoom do navegador continua permitido.

## Elevation & Depth

Fundo acetinado; não flat, não neon intenso. Três camadas: degradê principal, radial atrás do produto e iluminação elíptica champagne na base. Valores de referência estão em `tokens.json`, sem CSS importado globalmente.

Preservar transparência e sombra incorporada de cada produto. Sombra de contato rente à base, difusa e escura; brilho champagne ao redor, sem plataforma visível. Reservar até dois pontos sutis de brilho nas bordas por card, sem contorno todo branco. Raios das Heroes rosa e champagne; quando os raios estiverem na imagem rasterizada, pedir nova arte, nunca aplicar hue-rotate sobre o produto.

Não remover os efeitos aprovados por preferências de uma ferramenta. Intensidade final depende de comparação renderizada com Categorias. Animação de resposta de 160ms e painéis de 220ms; respeitar reduced-motion, sem cintilação. Não adicionar movimento nesta rodada.

## Shapes

Cards arredondados, referências de 16/24px conforme densidade; botões pequenos com 12px ou formato pílula quando existente. Logos sempre circulares, sem recortar as marcas. Aro rosa/champagne integrado ao tom do card, sem brilho branco exagerado. Bordas finas acetinadas; não converter todos os elementos em círculos ou alterar diâmetros aprovados.

## Components

- **Cards de categorias:** título, arte 3D, etiqueta de quantidade e seta existentes. Preservar área de produto e superfície luminosa. Alternância cromática pelo plano de referência, sem mudar ordenação alfabética.
- **Cards de fornecedor:** marca original grande no topo, nome/código, produto ilustrativo, legenda, contatos, favorito e botão existentes. Não modificar distribuição de imagens, dados, logos, mockups ou URLs cadastradas.
- **Botões:** variantes rosa/champagne, texto marinho para contraste; amora/off-white quando necessário. Hover tem mudança tonal discreta; foco champagne visível de 2px, offset 3px. Estados disabled, loading e active preservam semântica, não só cor. Meta de área de toque 44px; verificar exceções WCAG de 24px separadamente.
- **Etiquetas:** contagem champagne claro/pérola/off-white, tipografia legível e sem brilho sob letras. NOVO/NOVA mantêm a indicação textual.
- **Heroes:** composição e texto vivos existentes, imagem sem texto na arte; raios rosa/champagne e superfície de base. Não replicar notificações ou menus do protótipo que não existam no aplicativo.
- **Ícones:** manter 3D, proporção e transparência. Não trocar por SVG esquemático, aplicar filtros destrutivos ou redesenhar marcas de fornecedor.

## Do's and Don'ts

Usar Categorias como referência de equilíbrio, uma família oficial e tokens por papel. Conferir o celular real além da emulação. Separar identidade aprovada de implementação pendente e números reais de números ilustrativos.

Não aplicar a paleta global, inventar paletas/fontes/funcionalidades, modificar Supabase ou regras de acesso, misturar o PR 37, sobrescrever PR 38 ou publicar esta etapa em produção. Reversão da tipografia: remover a importação de `official-type-preview.css` em `src/main.tsx`; nenhum dado depende dela.

Documentos complementares: [auditoria](docs/design-system/AUDITORIA.md), [inventário de imagens](docs/design-system/IMAGENS.md), [validação](docs/design-system/VALIDACAO.md), [tokens](docs/design-system/tokens.json).

### Home — consolidação final do PR 39

Os materiais por identidade e a verificação desktop/mobile estão em [HOME_FINAL.md](docs/design-system/HOME_FINAL.md). A logomarca transparente é exibida diretamente sobre marinho, sem placa. A versão com letras claras foi solicitada para resolver o contraste da arte fornecida; não aplicar filtros ou um novo fundo como compensação.

### Alternância mobile da Home — revisão aprovada para teste

A pedido da usuária, os materiais mobile agora alternam entre colunas de forma independente do desktop, por identidade da ferramenta. A sequência e a iluminação ampliada estão em [HOME_MOBILE_LIGHT.md](docs/design-system/HOME_MOBILE_LIGHT.md). Esta revisão substitui a exigência anterior de fundos idênticos entre os dois dispositivos; mantém a paleta e a estrutura.

### Destaques e restauração da marca — Home

O degradê framboesa/champagne/marfim limita-se aos destaques de texto, item ativo e bordas/ícones das ações inferiores. Os cards e suas sequências cromáticas permanecem intactos. A marca e o S originais anteriores ao redesign foram restaurados, substituindo a pendência de nova arte. Ver [HOME_ACCENTS.md](docs/design-system/HOME_ACCENTS.md).

### Etapa 2 — fornecedores, Preview39

Materiais compartilhados em `src/styles/suppliers-official.css`; escopo explícito em `official-identity.ts`. Desktop e mobile têm sequências independentes, com alternância por linha e coluna. Botões rosa/champagne e etiquetas champagne claro/pérola/off-white preservam contraste. WhatsApp e Instagram mantêm suas cores originais; produtos, logos e mockups não são recoloridos. As 18 Heroes fornecidas estão mapeadas em `docs/design-system/stage2/assets.json`. Ver [relatório e capturas](docs/design-system/STAGE2.md).

### Marca oficial V2

O Kit EmpreendaJá com Soph V2 Corrigido é a referência vigente da marca. Use os WebP transparentes de `src/assets/brand/` sobre fundos escuros e o símbolo S fornecido nas aplicações compactas. Preserve a proporção, a transparência e o acabamento do arquivo original. A marca anterior fica como histórico. As marcas, produtos e mockups dos fornecedores continuam com seus próprios arquivos.

O login usa os fundos desktop e mobile do kit, a logo centralizada, campos marfim e o degradê oficial de ação. O manifest preserva `id`, `start_url` e `scope`. O [relatório da marca V2](docs/design-system/MARCA_V2.md) registra as aplicações e as evidências.
