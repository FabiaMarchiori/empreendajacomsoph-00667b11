# Procedimento interno — pedidos de privacidade (LGPD)
**EmpreendaJá com Soph | minuta operacional v1 | 30/11/2026**

> **Uso interno — não publicar este arquivo no site.** Esta minuta complementa a Política de Privacidade v1.1; não é parecer jurídico. Não registrar dados pessoais, tokens ou detalhes de incidentes em issues públicas, no código ou neste documento. A titular do projeto confirmou que ela própria atenderá o canal. O local restrito de armazenamento das ocorrências ainda deve ser definido.

## Canais e responsáveis
- Canal público já informado nas políticas: **acesso@empreendajacomsoph.com.br** e WhatsApp **(11) 98334-8749**.
- Responsável pela triagem e resposta: **a própria responsável pelo EmpreendaJá com Soph**, conforme confirmação da titular. Suplente: **não definido**. Este registro não representa designação formal de encarregado LGPD.
- Atendimento LGPD pode ser realizado pelo controlador ou por pessoa designada. Não declarar existência de encarregado formal sem nomeação.
- Registro restrito: **A DEFINIR** (planilha privada protegida/serviço de tickets; nunca GitHub público).

## Fluxo mínimo (um pedido por ocorrência)
1. **Receber e protocolar:** registrar código interno, data/hora e canal; enviar confirmação sem prometer prazo não verificado. Não pedir senha nem números completos de cartão.
2. **Classificar:** confirmação/acesso, correção, exclusão, portabilidade, informação sobre compartilhamento, oposição, revogação de consentimento de marketing ou outra solicitação. Se for cancelamento de assinatura, encaminhar à Kiwify; *cancelamento não é automaticamente exclusão ou reembolso*.
3. **Verificar identidade proporcionalmente:** preferir e-mail da conta e validação por sessão ou confirmação em canal previamente cadastrado. Solicitar somente informações adicionais necessárias, nunca credenciais ou cópia indiscriminada de documentos.
4. **Localizar a informação:** Supabase Auth, perfis, vínculos/assinaturas, Central de Fornecedores quando aplicável, Soph Gestão (banco ERP separado), módulos locais e logs. Verificar solicitações de dados na Kiwify, Brevo, Netlify e provedores de IA quando a finalidade exigir. Os provedores podem ter responsabilidades e procedimentos próprios.
5. **Avaliar base legal e retenção:** separar dados dispensáveis daqueles que devam ser retidos para contrato, obrigações fiscais/legais, segurança e exercício de direitos. Nunca apagar comprovantes de compra ou vínculo sem conciliação e avaliação. Documentar fundamento e prazo aplicável antes de excluir.
6. **Executar com proteção:** exportar os dados pertinentes sem expor terceiros; corrigir informações incorretas; eliminar/anonimizar somente o que for adequado; confirmar que não há repercussão indevida nos demais acessos, benefícios, empresa ou registros financeiros.
7. **Responder:** informar o que foi atendido, o que não pode ser atendido e por qual motivo, canal para esclarecimento e eventuais terceiros envolvidos, observando as regras e prazos legais aplicáveis. Para confirmação de tratamento e acesso, considerar os prazos específicos do art. 19 da LGPD; os demais direitos podem exigir avaliação do caso e normas complementares.
8. **Concluir e guardar evidência mínima:** datas, decisão, responsáveis, medidas, fornecedores comunicados, resposta enviada, fundamento de retenção. Rever prazo de conservação deste registro e restringir o acesso.

## Modelo de registro interno (sem dados reais neste arquivo)
| Campo | Exemplo de formato |
| --- | --- |
| Protocolo | LGPD-AAAA-0001 |
| Recebimento (data/hora/fuso) | AAAA-MM-DD HH:MM -03:00 |
| Canal e natureza do pedido | E-mail / acesso aos dados |
| Titular / identificador interno | ID protegido em sistema restrito |
| Identidade validada por | Confirmação pelo e-mail da conta |
| Sistemas consultados | Auth, Assinaturas, ERP, Kiwify, Brevo etc. |
| Base legal / restrição / retenção | Fundamentação resumida |
| Ação e conferência | Executada, parcialmente atendida ou negada motivadamente |
| Data, responsável e resposta | Registrar prova no sistema restrito |

## Mensagens sugeridas (adaptar ao caso)
**Recebimento:** "Recebemos sua solicitação de privacidade e vamos verificar os dados e as medidas cabíveis. Para proteger sua conta, poderemos solicitar uma confirmação de identidade proporcional. Não envie senhas nem dados completos de pagamento."

**Conclusão:** "Sua solicitação [referência] foi analisada. [Resumo objetivo do atendimento]. [Dados preservados e justificativa legal, quando necessário]. Para dúvidas ou complementação, responda a esta mensagem."

## Limites e cuidados
- Não oferecer botão de exclusão automática antes de mapear dependências entre contas, assinaturas, gestão financeira e fornecedores.
- A retirada de consentimento para marketing deve ser refletida também nas ferramentas de envio; não interfere em notificações transacionais necessárias ao serviço.
- Se houver indício de incidente de segurança (exposição, credencial comprometida, acesso cruzado), abrir também o **Plano de Resposta a Incidentes**, sem aguardar a conclusão deste pedido.
- Criar uma matriz de retenção por categoria e preencher períodos somente com fundamento confirmado e revisão jurídica.
