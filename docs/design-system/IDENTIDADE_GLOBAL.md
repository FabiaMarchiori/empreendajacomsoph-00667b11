# Padronização visual do EmpreendaJá com Soph

Base de comparação `e6cd2dd`, na branch `codex/refinamento-final-layout-performance`. As capturas e medições usam Chromium, zoom de 100%, altura de 768 px e dados fictícios. A entrega faz parte do [PR #40](https://github.com/FabiaMarchiori/empreendajacomsoph-00667b11/pull/40) e do [Preview 40](https://deploy-preview-40--appempreendajacomsoph.netlify.app).

## Telas e componentes

| Área | Rotas ou estados revisados | Resultado |
| --- | --- | --- |
| Navegação e rodapé | Sidebar expandida e recolhida, sidebar lateral mobile, menu inferior, Mais, iniciais, foco, hover e rolagem | Os componentes compartilhados usam o degradê oficial de seleção. Os destinos e a preferência da sidebar foram conferidos. |
| Home e catálogo aprovado | `/`, `/fornecedores`, `/fornecedores/importadoras-25`, Categorias e listagem de Bijuterias | Os estilos aprovados continuam respondendo pelo conteúdo dessas telas. A checagem de Categoria mediu os 15 cards. |
| Estruture | `/estruture`, `/estrutura/abrir-mei`, `/estrutura/logo-marca`, `/estrutura/registrar-marca` | Paleta, tipografia, trilha, progresso, passos e controles. |
| Vendas | `/vendas`, `/vendas/marketplaces`, `/vendas/dominio-site` | Tema e reorganização do conteúdo dos dois cards principais. Três dicas compactadas no desktop. |
| Gestão e Precificação | `/gestao`, `/gestao/precificacao` e suas subrotas `simulador`, `canais`, `configuracoes` | Tema dos indicadores, formulários, histórico de simulações, navegação e modal de canais. |
| Soph Gestão | `/gestao/soph-gestao` e suas subrotas `vendas`, `produtos-estoque`, `financeiro`, `contatos` | Tema da navegação, painéis e formulários. O ensaio usou respostas fictícias para empresa e indicadores. |
| Chat com a Soph | `/soph` | Cabeçalho, área de conversa, balões, campo de digitação e envio. Mensagens da Soph em marinho e da usuária em amora. |
| Conta, Acessos e Suporte | `/conta`, `/acessos`, atalho Suporte | Tema dos painéis e do formulário. Suporte conserva o destino externo do WhatsApp. |
| Busca, Favoritos e perfis | `/fornecedores/importadoras-25/busca`, `/favoritos` e `/fornecedor/203` sob o mesmo prefixo | Tema de diretório e perfil, com os modelos de card e as cores das redes sociais preservados. |
| Bolsas, Mochilas e Malas | `/fornecedores/bolsas-mochilas-malas` e suas subrotas `lista`, `busca`, `favoritos`, `fornecedor/303` | Tema das páginas e dos estados de acesso. O ensaio das listagens usou um plano fictício do nicho e amostras de fornecedores. |
| Sessão e páginas públicas | `/login`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/cadastro/confirmacao`, `/obrigado` | Tema de formulários e telas de estado. O callback foi conferido na variante de espera, sem um link de sessão real. |
| Documentos legais | `/termos`, `/privacidade`, `/cookies`, `/cancelamento-reembolso`, `/aviso-soph-ia` | Cores dos painéis, navegação, links e foco. |

O tema usa DM Sans, os sete tons oficiais e o degradê framboesa → champagne acobreado → marfim perolado. As superfícies usam reflexos superiores, luz de base em champagne, relevo interno e sombra de contato. O logo, símbolo S e avatar da Soph continuam com os mesmos arquivos.

## Medidas comparativas em CSS px

| Medida | Antes | Depois |
| --- | ---: | ---: |
| Dicas de Especialista, sidebar aberta | 340,66 × 202 | 340,66 × 142,66 (−29,4% em altura) |
| Dicas de Especialista, sidebar recolhida | 407,33 × 202 | 407,33 × 140 (−30,7%) |
| Caixa dos ícones das dicas, sidebar aberta | 137,53 × 164 | 137,53 × 164 |
| Caixa dos ícones das dicas, sidebar recolhida | 148 × 164 | 148 × 164 |
| Arte dos cards principais de Vendas, sidebar aberta | 168,11 × 196 | 168,11 × 196 |
| Arte dos cards principais de Vendas, sidebar recolhida | 184 × 196 | 184 × 196 |
| Arte dos cards principais de Vendas a 402 px | 132 × 164 | 132 × 164 |
| Cabeçalho da Soph, desktop nos dois estados | 53 de altura | 53 de altura |
| Cabeçalho da Soph, mobile a 402 px | 49 de altura | 49 de altura |

O navegador retornou um único retângulo para a palavra “Marketplaces” nas cinco condições. As três dicas têm a mesma altura em cada condição. Em Categorias, a comparação dos cards coincidiu com a etapa anterior nos cinco cenários. O teste de transparência dos PNGs encontrou zero interseções com títulos e controles. Foram três colunas de 230 px no desktop e duas colunas de 224 px no mobile.

As amostras de contraste calculadas com a paleta mostram 5,40:1 para marinho sobre o extremo framboesa do item ativo, 5,39:1 para champagne sobre marinho acetinado e 17,37:1 para marfim sobre marinho profundo. A medição geométrica verificou o transbordamento horizontal do documento. A revisão visual de Vendas e Soph conferiu a área útil dos textos e das imagens e a diferenciação dos balões.

## Capturas antes e depois

| Tela | 1366 × 768 | Mobile 402 px |
| --- | --- | --- |
| Estruture | [Antes](identidade-global/antes/estruture-1366.jpg) · [Depois](identidade-global/depois/estruture-1366.jpg) | [Antes](identidade-global/antes/estruture-402.jpg) · [Depois](identidade-global/depois/estruture-402.jpg) |
| Vendas, sidebar aberta | [Antes](identidade-global/antes/vendas-1366.jpg) · [Depois](identidade-global/depois/vendas-1366.jpg) | [Antes](identidade-global/antes/vendas-402.jpg) · [Depois](identidade-global/depois/vendas-402.jpg) |
| Vendas, sidebar recolhida | [Antes](identidade-global/antes/vendas-1366-recolhida.jpg) · [Depois](identidade-global/depois/vendas-1366-recolhida.jpg) | |
| Gestão | [Antes](identidade-global/antes/gestao-1366.jpg) · [Depois](identidade-global/depois/gestao-1366.jpg) | [Antes](identidade-global/antes/gestao-402.jpg) · [Depois](identidade-global/depois/gestao-402.jpg) |
| Conversa com a Soph | [Antes](identidade-global/antes/conversa-1366.jpg) · [Depois](identidade-global/depois/conversa-1366.jpg) | [Antes](identidade-global/antes/conversa-402.jpg) · [Depois](identidade-global/depois/conversa-402.jpg) |
| Soph Gestão | [Antes](identidade-global/antes/gestao-soph-gestao-1366.jpg) · [Depois](identidade-global/depois/gestao-soph-gestao-1366.jpg) | [Antes](identidade-global/antes/gestao-soph-gestao-402.jpg) · [Depois](identidade-global/depois/gestao-soph-gestao-402.jpg) |
| Bolsas, Mochilas e Malas | [Antes](identidade-global/antes/fornecedores-bolsas-mochilas-malas-1366.jpg) · [Depois](identidade-global/depois/fornecedores-bolsas-mochilas-malas-1366.jpg) | [Antes](identidade-global/antes/fornecedores-bolsas-mochilas-malas-402.jpg) · [Depois](identidade-global/depois/fornecedores-bolsas-mochilas-malas-402.jpg) |

Outros estados observados a 402 px incluem a [sidebar lateral](identidade-global/depois/sidebar-mobile.jpg) e o [modal Novo Canal](identidade-global/depois/modal-402.jpg).

## Artes existentes a revisar em etapa futura

| Área | Arquivos existentes | Traço da identidade anterior |
| --- | --- | --- |
| Heroes de Estruture, Vendas e Gestão | `src/assets/business/headers/{loja-checklist,compras-online-crescimento,crescimento-logistica}.png` | Trilhas e brilhos ciano, objetos azuis e violetas saturados. |
| Estruture | `src/assets/business/icons/{maleta-roxa,escudo-marca,leque-cores}.png` | Maleta e escudo em violeta intenso, leque multicolorido. |
| Vendas | `src/assets/business/icons/{laptop-globo,loja-online,camera-roxa,alvo-dardo}.png` | Áreas significativas em azul elétrico, violeta e ciano. A estrela dourada foi conferida e já se aproxima dos acentos quentes. |
| Gestão | `src/assets/business/icons/{erp-sistema,precificacao-etiquetas-moedas,estoque-caixas,contas-pagar-calendario,dre-relatorio-financeiro,fluxo-caixa-carteira}.png` | Painéis azuis e violetas e detalhes neon nas ilustrações. |
| Bolsas | `src/assets/bolsas/header-bolsas-mochilas-malas.png` | Mochila turquesa com mala violeta. Revisão futura cabe junto ao restante das artes do nicho. |

## Skills e verificações

- **Impeccable 4.13.1.** O comando `context` leu a identidade aprovada. As referências de layout e acabamento orientaram a redistribuição do espaço e a preservação da escala das artes. O detector mecânico no escopo de layout retornou zero achados nos estilos globais, de Vendas e da Soph.
- **UI/UX Pro Max 2.15.0.** A busca local no domínio UX para hierarquia, contraste e reflow orientou a consistência dos estados ativos e a conferência das duas colunas de Vendas, dos textos e dos campos em larguras estreitas.
- Build Vite e TypeScript aprovados. Vitest com **270 aprovados, 9 ignorados e 2 falhas jurídicas conhecidas**. Playwright jurídico com **28 aprovados e 2 falhas conhecidas** na expectativa do placeholder da Soph. ESLint com **25 erros e 13 avisos**, conforme [baseline](REFINAMENTO_VALIDACAO.md).
- A verificação de interação conferiu o degradê dos estados ativos, reabertura da sidebar após navegação e recarga, destinos de Favoritos e Histórico, link de Suporte, abertura/fechamento do modal Novo Canal e envio e recebimento de mensagens fictícias. O ensaio cobre a interface. As integrações, operações financeiras com dados reais e envio de mensagens a contatos externos ficaram fora da validação.

As 44 rotas foram verificadas em cinco condições, totalizando 220 medições sem transbordamento horizontal. A [matriz de rotas e larguras](identidade-global/rotas.csv) registra a tela carregada, a tipografia do primeiro título exibido e o transbordamento medido.
