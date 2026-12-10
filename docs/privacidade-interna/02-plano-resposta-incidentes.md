# Plano interno de resposta a incidente com dados pessoais
**EmpreendaJá com Soph | minuta operacional v1 | 30/11/2026**

> **Uso interno e confidencial.** Não publique evidências, logs, nomes de clientes, tokens ou segredos no repositório. Este roteiro é preventivo, não indica que houve incidente. Aplicar com assessoria técnica/jurídica quando necessário.

## 0. Preparação — preencher antes de um incidente
| Papel | Responsável |
| --- | --- |
| Coordenação da resposta / decisão do controlador | A própria responsável pelo EmpreendaJá com Soph, conforme confirmação da titular |
| Suplente e suporte técnico | A DEFINIR |
| Contato jurídico/privacidade | A DEFINIR |
| Canal único de contato público | acesso@empreendajacomsoph.com.br |
| Cofre restrito para evidências e protocolos | A DEFINIR |
| Lista de plantão e contato dos provedores | A DEFINIR |

**Serviços a considerar:** EmpreendaJá Supabase (cadastro/assinaturas), Supabase ERP (Soph Gestão 2.0), Netlify, GitHub, Kiwify, Brevo e Lovable AI Gateway/Google Gemini, conforme o serviço afetado. Registrar as contas corretas, contatos oficiais e suporte de cada provedor em repositório restrito, não em texto público.

## 1. Identificar e preservar
- Registrar **quando o evento ocorreu, quando foi detectado e quando o controlador tomou conhecimento** (hora e fuso).
- Anotar origem do aviso, suspeitas, sistemas envolvidos, tipos de dados e estimativa de titulares afetados. Distinguir falha sem exposição de incidente efetivo ou provável.
- Preservar cópias necessárias de logs e evidências com acesso restrito, cadeia básica de custódia, timestamps e minimização de dados.
- **Não apagar tabelas nem limpar logs por reflexo**, especialmente sem backup confirmado. Não compartilhar chaves, senhas ou dados pessoais em chats/PRs.

## 2. Conter sem ampliar o dano
- Para credenciais/chaves suspeitas: avaliar revogação/rotação e as consequências para webhooks, pagamentos, IA e sessões. Planejar ordem segura e comunicar responsáveis técnicos.
- Para acesso entre contas/empresas: suspender o endpoint ou restringir o papel/política afetado, preservando usuários legítimos na medida do possível; testar com conta autorizada e não autorizada.
- Para provedor de terceiros: abrir protocolo no suporte oficial; solicitar detalhes sobre período, classes de dados, abrangência e medidas adotadas.
- Guardar decisões e horários. Não prometer solução nem afirmar ausência de exposição sem investigação.

## 3. Avaliar risco ou dano relevante
Documentar: tipo de dados (identificação, autenticação, financeiros, de clientes do ERP, dados sensíveis), volume, quantidade de pessoas, facilidade de identificar titulares, possibilidade de fraude/discriminação/dano material ou moral, vulnerabilidade dos titulares, abrangência, acesso indevido comprovado ou provável, medidas de proteção efetivas (criptografia, anonimização) e impactos sobre pessoas.

**Critério de decisão:** se o incidente **puder causar risco ou dano relevante** aos titulares, avaliar formalmente a obrigação de comunicar **ANPD e titulares**, observando a Resolução CD/ANPD nº 15/2024, particularidades de agentes de pequeno porte elegíveis e normas específicas. Registrar a fundamentação tanto para comunicar quanto para não comunicar.

**Prazo geral de comunicação:** três dias úteis, a contar do conhecimento de que o incidente afetou dados pessoais, quando presentes os pressupostos legais, ressalvados prazos específicos e eventual enquadramento regulatório que altere a contagem. Antecipar a avaliação; não esperar concluir a perícia. A ANPD admite comunicação preliminar e complementar em situações definidas no regulamento. Confirmar o prazo aplicável com o jurídico em cada caso.
Referência oficial: https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis

## 4. Comunicar quando cabível
- **À ANPD:** usar o formulário/canal oficial e preencher os dados solicitados com veracidade; identificar o controlador, incidente, dados, titulares, medidas de contenção e contato.
- **Aos titulares:** comunicação clara, individual quando possível; explicar natureza do evento, categorias de dados, riscos conhecidos, medidas adotadas, recomendações de proteção e canal de suporte. Não divulgar dados de outras pessoas.
- Se informações ainda forem insuficientes, registrar limitações, comunicar o que é comprovado e complementar conforme a norma.
- Se incidente for de operador/fornecedor, registrar quando o controlador foi informado, o contrato e a necessidade de comunicações próprias. A comunicação do fornecedor não substitui automaticamente a obrigação do controlador.

## 5. Recuperação e confirmação
- Corrigir causa raiz; implementar patch em branch, revisar permissões/segredos, testes automatizados e teste real controlado em autenticação.
- Verificar RLS e isolamento entre empresas e usuários, assinatura/vínculo, ERP legado e novo, fluxos Kiwify/Brevo e dados financeiros.
- Conservar evidências de deploy, decisões e comunicação, controlando acessos. Reabrir caso se surgirem novos fatos.
- Fazer retrospectiva: causa, alcance, duração, eficácia da resposta, medidas preventivas, responsáveis e datas.

## 6. Registro mínimo restrito
Protocolo | Detecção | Conhecimento pelo controlador | Sistemas e categorias de dados | Quantidade estimada de titulares | Medidas com data/hora | Avaliação de risco e fundamento | Comunicado? Quando? Para quem? | Fechamento e lições aprendidas.

**IMPORTANTE:** o formulário de registro é uma estrutura de trabalho, não deve conter dados reais no GitHub.

## 7. Textos-base (a adequar após apuração e revisão jurídica)
**Confirmação de relato:** "Recebemos seu relato de possível problema de segurança e iniciamos a apuração. Se precisarmos confirmar informações adicionais, utilizaremos nossos canais oficiais. Não envie senhas ou dados financeiros completos."

**Aviso aos titulares (somente quando cabível):** "Identificamos um incidente que pode ter afetado [categorias de dados] entre [período], no serviço [recurso]. Estamos apurando a extensão e adotamos [medidas verificadas]. Os riscos identificados são [descrição objetiva]. Recomendamos [ações pertinentes]. Para dúvidas, contate [canal oficial]. Atualizaremos as informações se necessário."

## 8. Verificação periódica
A cada mudança de fornecedor, autenticação, integração de assinaturas ou módulo ERP: atualizar esta lista e contatos de emergência. Simular uma situação sem dados reais, incluindo decisão documentada sobre a comunicação.
