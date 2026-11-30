-- PROPOSTA (NÃO APLICADA): executar no Supabase do EmpreendaJá após aprovação.
-- Registro append-only de declarações RECEBIDAS pelo Auth no momento de criação.
-- Não altera políticas de assinatura, perfis, login ou cadastros antigos.
begin;

create table if not exists public.registration_legal_receipts (
  id bigint generated always as identity primary key,
  user_id uuid not null unique,
  email_at_registration text,
  terms_version text not null,
  privacy_version text not null,
  adult_18_declared boolean not null check (adult_18_declared),
  marketing_opt_in boolean not null default false,
  received_at timestamptz not null default clock_timestamp(),
  capture_method text not null default 'auth_signup_metadata'
    check (capture_method in ('auth_signup_metadata','authenticated_confirmation'))
);

-- Ativação somente quando esta migration for aprovada e aplicada; preserva as contas anteriores.
create table if not exists public.registration_legal_rollout (
  id boolean primary key default true check (id),
  effective_at timestamptz not null default clock_timestamp()
);
insert into public.registration_legal_rollout(id) values(true) on conflict(id) do nothing;
alter table public.registration_legal_rollout enable row level security;
revoke all on public.registration_legal_rollout from public, anon, authenticated;
grant select on public.registration_legal_rollout to service_role;

alter table public.registration_legal_receipts enable row level security;
revoke all on public.registration_legal_receipts from public, anon, authenticated;
revoke all on sequence public.registration_legal_receipts_id_seq from public, anon, authenticated;
-- Administração técnica pode consultar a prova recebida; usuários não podem editar a evidência.
grant select on public.registration_legal_receipts to service_role;

create or replace function public.capture_registration_legal_receipt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $capture$
begin
  -- Só grava quem enviou a declaração no cadastro.
  -- Contas antigas e integrações sem essas declarações não são bloqueadas.
  if new.raw_user_meta_data ->> 'legal_terms_accepted' = 'true'
    and new.raw_user_meta_data ->> 'legal_adult_18_declared' = 'true'
    and new.raw_user_meta_data ->> 'legal_terms_version' = '1.1'
    and new.raw_user_meta_data ->> 'legal_privacy_version' = '1.1'
  then
    insert into public.registration_legal_receipts
      (user_id,email_at_registration,terms_version,privacy_version,
       adult_18_declared,marketing_opt_in)
    values
      (new.id,lower(new.email),'1.1','1.1',true,
       new.raw_user_meta_data ->> 'legal_marketing_opt_in' = 'true')
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$capture$;

revoke all on function public.capture_registration_legal_receipt() from public, anon, authenticated;
do $create$
begin
  if not exists (
    select 1 from pg_trigger
    where tgrelid='auth.users'::regclass and tgname='on_auth_user_capture_legal'
  ) then
    create trigger on_auth_user_capture_legal
      after insert on auth.users
      for each row execute function public.capture_registration_legal_receipt();
  end if;
end;
$create$;

-- Estado autoritativo: apenas usuários criados APÓS a implantação precisam registrar
-- uma declaração. Não interrompe nenhum cadastro anterior.
create or replace function public.registration_legal_status()
returns boolean
language sql stable security definer set search_path = ''
as $status$
  select coalesce((
    select not exists (
      select 1 from auth.users u
      cross join public.registration_legal_rollout rollout
      where u.id = (select auth.uid())
        and rollout.id = true
        and u.created_at >= rollout.effective_at
        and not exists (
          select 1 from public.registration_legal_receipts receipt
          where receipt.user_id = u.id and receipt.adult_18_declared
            and receipt.terms_version = '1.1'
        )
    )
  ), false)
  where (select auth.uid()) is not null
$status$;

revoke all on function public.registration_legal_status() from public, anon, authenticated;
grant execute on function public.registration_legal_status() to authenticated;

-- Uma conta nova do Google pode completar o aceite DEPOIS do OAuth.
-- A conta antiga é liberada pelo status sem passar por este procedimento.
create or replace function public.record_registration_legal_choice(
  p_terms_accepted boolean,
  p_adult_18_declared boolean,
  p_marketing_opt_in boolean
)
returns boolean
language plpgsql security definer set search_path = ''
as $choice$
declare uid uuid := (select auth.uid()); 
begin
  if uid is null or coalesce((select auth.jwt() ->> 'is_anonymous') = 'true',false)
    or p_terms_accepted is distinct from true
    or p_adult_18_declared is distinct from true
    or p_marketing_opt_in is null
  then
    raise exception 'DECLARATIONS_REQUIRED' using errcode='22023';
  end if;
  if not exists(select 1 from auth.users where id=uid) then
    raise exception 'USER_NOT_FOUND' using errcode='28000';
  end if;
  insert into public.registration_legal_receipts
    (user_id,email_at_registration,terms_version,privacy_version,
     adult_18_declared,marketing_opt_in,capture_method)
  select u.id, lower(u.email), '1.1', '1.1', true, p_marketing_opt_in, 'authenticated_confirmation'
  from auth.users u where u.id=uid
  on conflict(user_id) do nothing;
  return true;
end;
$choice$;

revoke all on function public.record_registration_legal_choice(boolean,boolean,boolean)
 from public,anon,authenticated;
grant execute on function public.record_registration_legal_choice(boolean,boolean,boolean) to authenticated;

do $verify$
begin
  if not (select relrowsecurity from pg_class where oid='public.registration_legal_receipts'::regclass) then
    raise exception 'RLS missing';
  end if;
  if has_table_privilege('authenticated','public.registration_legal_receipts','UPDATE')
    or has_table_privilege('authenticated','public.registration_legal_receipts','INSERT')
    or has_table_privilege('anon','public.registration_legal_receipts','SELECT') then
    raise exception 'Unexpected public legal-receipts grants';
  end if;
end;
$verify$;

commit;
