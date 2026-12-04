# Cosméticos — associação ilustrativa por fornecedor

Rota real preservada: `/fornecedores/importadoras-25/categoria/cosmeticos-e-perfumes`. Título visual: Cosméticos.

29 registros reais consultados por SELECT em `public.fornecedores`. Foram conferidos nome, categoria, Instagram cadastrado e, quando disponível, a captura comercial já cadastrada em `mockup_url`. Não há campo de descrição/especialidade no esquema atual. Nenhum dado ou URL de fornecedor foi alterado. As capturas antigas são evidência limitada, não confirmação de catálogo ou estoque atual.

A especialidade explicitamente declarada prevalece sobre variedade visual. Há vários especialistas em perfumes árabes e somente dois frascos de estilo árabe anexados: repetições desse grupo são necessárias. Não inventamos especialidades capilares/skincare para lojas genéricas; suas imagens são apenas representações da categoria. Não foram adicionadas descrições comerciais.

| Código | Fornecedor | Imagem | Base da escolha |
|---|---|---|---|
| F146 | ABU DHABI | `perfume-cristal` | Nome, Instagram ou bio cadastrada declara perfumaria; frasco ilustrativo, sem alegação de origem. |
| F172 | ALNASSIM PERFUMES | `perfume-arabe` | Bio da captura cadastrada declara perfumes árabes. |
| F139 | ALTÂNTICO ELETRÔNICO | `paleta-vibrante` | Sem especialidade suficiente: ilustração genérica de cosméticos, sem atribuir uma linha comercial. |
| F304 | APPLE BRAND - MAZEN | `perfume-laco` | Nome, Instagram ou bio cadastrada declara perfumaria; frasco ilustrativo, sem alegação de origem. |
| F203 | BLY IMPORTACAO | `perfume-rubi` | Nome, Instagram ou bio cadastrada declara perfumaria; frasco ilustrativo, sem alegação de origem. |
| F297 | DOLCE LUNA PERFUMES | `perfume-cristal` | Nome, Instagram ou bio cadastrada declara perfumaria; frasco ilustrativo, sem alegação de origem. |
| F298 | DUBAI STORES | `serum-rose` | Sem especialidade suficiente: ilustração genérica de cosméticos, sem atribuir uma linha comercial. |
| F171 | EMIRATES STORE | `perfume-arabe` | Bio da captura cadastrada declara perfumes árabes. |
| F208 | FELAGGIL DISTRIBUIDORA | `perfume-laco` | Nome, Instagram ou bio cadastrada declara perfumaria; frasco ilustrativo, sem alegação de origem. |
| F187 | FLORISA | `creme-facial` | Cosméticos declarados na referência cadastrada; produto ilustrativo genérico. |
| F189 | GOLD LUXOR | `perfume-rubi` | Bio da captura cadastrada declara perfumes árabes. |
| F119 | GRASSE PERFUMARIA | `perfume-cristal` | Nome, Instagram ou bio cadastrada declara perfumaria; frasco ilustrativo, sem alegação de origem. |
| F299 | INTERCONTINENTAL PERFUMES | `perfume-laco` | Nome, Instagram ou bio cadastrada declara perfumaria; frasco ilustrativo, sem alegação de origem. |
| F116 | LAPATTY COSMÉTICOS | `blush-bastao` | Cosméticos declarados na referência cadastrada; produto ilustrativo genérico. |
| F175 | LINDA DE BONITA COSMÉTICOS | `spray-verde` | Bio da referência cadastrada: colônia corporal/perfumaria/cosméticos. |
| F188 | MAREVIAN | `perfume-arabe` | Bio da captura cadastrada declara perfumes árabes. |
| F117 | MARIETA PERFUMES E COSMÉTICOS | `paleta-quente` | Cosméticos declarados na referência cadastrada; produto ilustrativo genérico. |
| F170 | MIMIMEY PERFUMARIA ÁRABES | `perfume-rubi` | Bio da captura cadastrada declara perfumes árabes. |
| F149 | PERFUMARIA ZEINAB | `perfume-arabe` | Bio da captura cadastrada declara perfumes árabes. |
| F207 | QUIKI IMPORTADOS | `perfume-rubi` | Bio da captura cadastrada declara perfumes árabes. |
| F177 | SHINE'S COSMÉTICOS | `gloss-rosa` | Cosméticos declarados na referência cadastrada; produto ilustrativo genérico. |
| F144 | TABATA ATACADO (JUSTIN CHEN) | `mascara-azul` | Sem especialidade suficiente: ilustração genérica de cosméticos, sem atribuir uma linha comercial. |
| F164 | UNGLE | `perfume-cristal` | Nome, Instagram ou bio cadastrada declara perfumaria; frasco ilustrativo, sem alegação de origem. |
| F300 | VIA ITÁLIA | `creme-azul` | Sem especialidade suficiente: ilustração genérica de cosméticos, sem atribuir uma linha comercial. |
| F301 | WCV IMPORTS | `mascara-rosa` | Sem especialidade suficiente: ilustração genérica de cosméticos, sem atribuir uma linha comercial. |
| F118 | YE PERFUMARIA OFICIAL | `perfume-laco` | Nome, Instagram ou bio cadastrada declara perfumaria; frasco ilustrativo, sem alegação de origem. |
| F088 | YX ACESSORIOS | `blush-compacto` | Sem especialidade suficiente: ilustração genérica de cosméticos, sem atribuir uma linha comercial. |
| F142 | ZABAY | `perfume-arabe` | Destaque de perfumes na referência comercial cadastrada. |
| F152 | ZYNEX | `perfume-rubi` | Bio da captura cadastrada declara perfumes árabes. |

## Arquivos e qualidade

Hero `1 - Hero Cosméticos Rosa e Dourado em Luz Neon.png`, completa, 2172 × 724. O protótipo `2 -Marketplace de Cosméticos Neon SopH.png` foi consultado apenas como referência. Não foi usado como página ou fundo dos cards.

15 imagens individuais selecionadas das 25 fornecidas, em 320/640 px WebP; as 10 restantes ficam fora do aplicativo para evitar peso desnecessário. O frasco duplicado entre os dois RARs é byte a byte idêntico. Preservadas proporções, transparência real e sombras; sem recorte, colagem, geração, recoloração ou filtros novos. Alfa de cada WebP conferido contra a versão redimensionada do PNG. Hashes e tamanhos em `cosmeticos-assets.json`.

Reutilizados integralmente Hero, card, CSS, distribuição de tons, controles e responsividade de Aviamentos; apenas registro da categoria e associação estável por ID adicionados. As associações não dependem da busca ou ordenação. Novos fornecedores sem regra explícita seguem a distribuição genérica já existente.

Logotipos e respectivos fallbacks continuam vindos do cadastro e do componente existente. Os selos NOVO mantêm sua data e tratamento global. Nenhuma integração, regra de acesso ou persistência foi alterada.
