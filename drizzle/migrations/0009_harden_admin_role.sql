CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ select (_user_id = auth.uid() or auth.role() = 'service_role')
  and exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
  and (_role <> 'admin' or exists (
    select 1 from auth.users u join public.admin_allowlist a on a.email = lower(u.email)
    where u.id = _user_id and u.email_confirmed_at is not null)) $$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$ begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  return new;
end; $$;