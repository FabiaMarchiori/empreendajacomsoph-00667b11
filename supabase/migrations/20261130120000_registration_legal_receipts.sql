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
    check (capture_method = 'auth_signup_metadata')
);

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
