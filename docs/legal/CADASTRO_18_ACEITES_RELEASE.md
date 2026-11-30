# Adequação jurídica de cadastro — implementação proposta, SEM publicação

**Branch isolada:** `codex/aceite-juridico-cadastro-18`. **NÃO aplicar a migração no Supabase de produção**, não fazer merge antes dos testes.

## Escopo

1. **Termos de Uso e Política de Privacidade:** no cadastro por e-mail, checkbox obrigatório, inicialmente desmarcado, com links para as duas páginas. Aceite específico dos **Termos**, ciência da **Política**; não descrevemos o aceite como consentimento genérico para todas as operações LGPD.
2. **Comprovante técnico:** `supabase/migrations/20261130120000_registration_legal_receipts.sql` prepara tabela append-only com RLS, sem grants de escrita pública, e gatilho em `auth.users` que arquiva as declarações recebidas pelo Auth na criação da conta. Informações: UUID, e-mail informado no cadastro, versões `1.1`, declaração 18+, opção de marketing e timestamp do servidor.
3. **Idade:** declaração obrigatória de 18 anos ou mais, sem coletar data de nascimento. Isto **não é verificação documental de idade**.
4. **Marketing:** checkbox separado, opcional e desmarcado. Não impede cadastro quando desmarcado; não confundir e-mails transacionais com publicidade. Ainda não sincroniza preferências de marketing com o Brevo. O exercício do direito de revogação é orientado ao canal de privacidade já publicado.

## Fatores de risco conhecidos / BLOQUEADORES para publicação

- O campo `raw_user_meta_data` é declarado pelo cliente, podendo ser enviado por outros consumidores da API Supabase Auth. O registro no trigger é uma **fotografia imutável do que a API recebeu**, datada no servidor, e não prova criptograficamente um clique humano na interface. Exige mecanismo server-side antimanipulação / revisão jurídica antes de tratar como prova conclusiva.
- **Google OAuth:** preparado um fluxo posterior à autenticação: a função `registration_legal_status` compara `auth.users.created_at` à data de ativação e à presença de evidência; novos usuários sem comprovante são redirecionados à tela `/cadastro/confirmacao`. O RPC `record_registration_legal_choice` registra a confirmação usando exclusivamente `auth.uid()` e horário do banco. Usuários anteriores à ativação não precisam aceitar retroativamente. Ainda falta testar com um ambiente Auth descartável e confirmar que nenhum outro endpoint privilegiado ignora essa exigência. O bloqueio de interface sozinho não é controle de acesso universal à API.
- Conferir se a política de marketing, templates e sistemas externos (Brevo/Kiwify) obedecem ao opt-in e à retirada da autorização. Não ativar listas promocionais com base somente no metadata.
- Não exigir reaceite de todos os 39 usuários preexistentes e **não modificar** autorização, assinaturas, funções legadas, ERP, gateway de IA ou webhooks.
- Migração não foi aplicada: falta validar cadastro de e-mail **e Google OAuth** com Auth real em ambiente descartável, coexistência com `handle_new_user`, RLS, idempotência, confirmação de e-mail, contas anteriores à implantação e evidências recebidas. A prévia do frontend **não é funcional para contas autenticadas protegidas antes dessa migration**, pois o gate recusa seguir se não conseguir consultar o RPC; não publicar somente o frontend.
- As páginas legais passam a versão **1.1**; publicação precisa ser atômica ou coordenada com a migração e fechamento do Google OAuth.
- Revisão jurídica profissional antes de colocar no ar; declaração de idade não se equipara a verificação.

## Testes em código

- `src/legal/registrationPolicy.test.ts`: menores e falta de concordância bloqueiam cadastro; marketing não é obrigatório e só vira `true` se escolhido.
- `tests/legal/public-pages.e2e.ts`: verifica três caixas inicialmente desmarcadas, botão de cadastro bloqueado sem maioridade/termos, liberado sem optar por marketing, links públicos.

## Critérios para avançar

[ ] CI de TypeScript, testes e build aprovados
[x] Implementação inicial do fluxo Google OAuth no código (testes autenticados ainda pendentes)
[ ] Teste da migration em banco de prévia sem registros de produção
[ ] Conferir não compartilhamento indevido/imutabilidade de evidência
[ ] Avaliação jurídica da redação das versões 1.1 e do fluxo
[ ] Aprovação explícita da responsável para qualquer aplicação no Supabase/merge.
