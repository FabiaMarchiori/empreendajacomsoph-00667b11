# Catálogo definitivo de ilustrações — PR #36

Escopo exclusivo: `/fornecedores/importadoras-25/categoria/bolsas-mochilas-e-malas`.

## Acervo e preservação

- 49 PNGs distintos, extraídos dos três arquivos independentes enviados pelo usuário.
- 98 WebPs transparentes (320/640 px), aproximadamente 17,57 MB no total. Nenhum recorte: o canvas inteiro, inclusive sombras translúcidas, foi redimensionado proporcionalmente.
- Codificação lossless, com comparação pixel a pixel entre cada imagem redimensionada e seu WebP decodificado (RGBA idêntico).
- Origem, dimensões, limites alfa e hashes de origem/saída: `bolsas-studio-assets.json`.
- Somente o novo registro `bags-studio-assets.ts` participa da distribuição ativa. Os arquivos antigos permanecem disponíveis no repositório para não afetar usos compartilhados.
- Hero preservada, incluindo arquivo e componente existentes; sem nova moldura ou arco.

## Acabamento aprovado

` supplier-studio-finish.css ` reutiliza as propriedades do CSS dos dois testes aprovados no commit `be1ea59`. Agora todos os cards recebem `data-finish="studio"`.

Os valores de magenta/turquesa foram mantidos literalmente. As quatro outras cores usam os mesmos efeitos e a paleta existente. Três camadas de degradê, sombra de contato, iluminação elíptica, filtros suaves, proporção de 44% e alinhamento inferior são compartilhados. Não há override de imagens/cores para dois fornecedores específicos.

O teste de navegador compara os estilos computados com o CSS anterior: fundo, sombras, filtros, posicionamento, tamanho, pseudo-elementos e aros magenta/turquesa idênticos.

## Distribuição

- Determinística para a mesma lista/ordem exibida, sem aleatoriedade.
- Usa os 49 arquivos antes de repetir; em uma lista de 72, cada arquivo aparece uma ou duas vezes.
- Repetições exatas são afastadas por pelo menos oito posições intermediárias.
- Dentro dessa cota, prioriza afastar famílias de modelos, cores e tipos dos três cards anteriores, considerando vizinhança em 1/2/3 colunas.
- Demanda por famílias abundantes é considerada para não concentrar malas rosadas ou bolsas semelhantes no fim da grade.
- Pesquisa, filtros e ordenação podem recompor as ilustrações para a nova ordem, sempre com o mesmo resultado para entradas iguais. Não alteram os dados do fornecedor.
- Família/tipo/cor descrevem apenas a imagem. Não foi atribuída especialidade comercial a fornecedores sem informação confirmada.

## Tipografia

Nomes completos permanecem intactos. A largura mínima para palavras como ATACADÃO permite quebra por palavras, com fallback apenas para tokens excepcionalmente longos. Fonte mantida.

## Verificação

- Build e TypeScript de aplicação/configuração.
- 37 testes pertinentes: apresentações, contatos, logos, novidades/30 dias, pesquisa, histórico de registros recentes e perfil.
- Playwright com 72 registros isolados: pesquisa, ordenação, favoritos/reload, três contatos, CTA/perfil, outra categoria preservada, expiração NOVO.
- Breakpoints com mouse e toque, sidebar expandida/recolhida; 1366×768 e 1440×900 com três colunas, tablet com duas, mobile com uma.
- Catálogo completo: todas as 72 imagens carregadas, 49 fontes distintas, ausência de overflow, estilos aprovados e ATACADÃO sem divisão.
- Capturas renderizadas no preview com respostas de teste interceptadas, sem conta real e sem qualquer escrita no banco. Essas fixtures existem apenas nos scripts de teste, nunca na aplicação.

Não houve alteração de banco, autenticação, permissões, APIs, contatos, outros segmentos, Home, Central ou banners. Sem merge ou produção.
