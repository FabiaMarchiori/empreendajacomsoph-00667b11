-- Disable the administrative workspace before restoring the previous Netlify deploy.
-- Keep the data, Storage objects and migration history for reconciliation.
begin;

revoke execute on function public.supplier_workspace(text,jsonb) from public, anon, authenticated;
revoke execute on function supplier_admin.run(text,jsonb) from public, anon, authenticated;

drop policy if exists "Supplier workspace owner can read draft images" on storage.objects;
drop policy if exists "Supplier workspace owner can insert draft images" on storage.objects;
drop policy if exists "Supplier workspace owner can verify published images" on storage.objects;
drop policy if exists "Supplier workspace restricts published image inserts" on storage.objects;
drop policy if exists "Supplier workspace restricts published image updates" on storage.objects;
drop policy if exists "Supplier workspace restricts published image deletes" on storage.objects;

notify pgrst, 'reload schema';
commit;
