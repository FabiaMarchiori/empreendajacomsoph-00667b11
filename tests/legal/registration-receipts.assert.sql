-- Validates the legal receipts migration in an isolated, disposable PostgreSQL database.
\set ON_ERROR_STOP on
insert into auth.users(id,email,created_at,raw_user_meta_data) values
 ('11111111-1111-1111-1111-111111111111','legacy@example.test','2025-01-01'::timestamptz,'{}'),
 ('22222222-2222-2222-2222-222222222222','oauth@example.test',clock_timestamp() + interval '1 minute','{}'),
 ('33333333-3333-3333-3333-333333333333','mail@example.test',clock_timestamp() + interval '1 minute',
  '{"legal_terms_accepted":true,"legal_adult_18_declared":true,"legal_terms_version":"1.1","legal_privacy_version":"1.1","legal_marketing_opt_in":false}');

do $$
begin
 if (select count(*) from public.registration_legal_receipts)<>1 then
  raise exception 'Email receipt not captured';
 end if;
 if (select email_at_registration from public.registration_legal_receipts where user_id='33333333-3333-3333-3333-333333333333')<>'mail@example.test' then
  raise exception 'Incorrect receipt email';
 end if;
 if (select marketing_opt_in from public.registration_legal_receipts where user_id='33333333-3333-3333-3333-333333333333') then
  raise exception 'Marketing must default false';
 end if;
 if has_table_privilege('authenticated','public.registration_legal_receipts','SELECT') or
    has_table_privilege('authenticated','public.registration_legal_receipts','UPDATE') then
  raise exception 'Receipt table unexpectedly readable/writable';
 end if;
end $$;

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',true);
do $$begin
 if public.registration_legal_status() IS DISTINCT FROM true then
   raise exception 'Legacy user should not be blocked';
 end if;
end $$;
rollback;

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',true);
do $$begin
 if public.registration_legal_status() IS DISTINCT FROM false then
   raise exception 'New OAuth user should require declarations';
 end if;
end $$;
select public.record_registration_legal_choice(true,true,false);
do $$begin
 if public.registration_legal_status() IS DISTINCT FROM true then
   raise exception 'New OAuth user should be allowed after confirmation';
 end if;
end $$;
select public.record_registration_legal_choice(true,true,true);
rollback;

-- The RPC transaction was rolled back. Check immutable server receipt in a committed transaction.
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',true);
select public.record_registration_legal_choice(true,true,false);
select public.record_registration_legal_choice(true,true,true);
commit;

do $$begin
 if (select count(*) from public.registration_legal_receipts where user_id='22222222-2222-2222-2222-222222222222')<>1 then
  raise exception 'Duplicate receipt inserted';
 end if;
 if (select marketing_opt_in from public.registration_legal_receipts where user_id='22222222-2222-2222-2222-222222222222') then
  raise exception 'Immutable receipt was changed';
 end if;
end $$;
