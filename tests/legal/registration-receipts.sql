-- Fixture de teste para PostgreSQL descartável. Nunca executar em produção.
begin;
set local role postgres;
create schema if not exists auth;
create role authenticated;
create role anon;
create role service_role;
create table auth.users (
 id uuid primary key,
 email text,
 created_at timestamptz not null default clock_timestamp(),
 raw_user_meta_data jsonb not null default '{}'::jsonb
);
create function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
create function auth.jwt() returns jsonb language sql stable as $$
 select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb
$$;
grant usage on schema auth to authenticated;
grant execute on function auth.uid(),auth.jwt() to authenticated;
commit;

-- Migration runs after fixture. The migration's rollout timestamp is the cutoff
-- between existing users and new users, no real user records involved.
