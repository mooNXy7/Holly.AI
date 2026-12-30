-- Holly Account — trava de dono unico (owner) no auth.users.
-- Apenas service_role/admin API consegue alterar raw_app_meta_data; signup publico
-- grava apenas user_metadata. Este trigger garante no maximo UM usuario com
-- app_metadata.role = 'owner', mesmo entre chamadas administrativas.
create or replace function public.enforce_single_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_count int;
begin
  if coalesce(new.raw_app_meta_data ->> 'role', '') = 'owner' then
    select count(*) into owner_count
      from auth.users u
     where u.id <> new.id
       and coalesce(u.raw_app_meta_data ->> 'role', '') = 'owner';
    if owner_count > 0 then
      raise exception 'only one owner account is allowed';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_single_owner() from public, anon, authenticated;

drop trigger if exists enforce_single_owner_trg on auth.users;
create trigger enforce_single_owner_trg
  before insert or update of raw_app_meta_data on auth.users
  for each row execute function public.enforce_single_owner();
