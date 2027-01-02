create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Profiles readable by signed in" on public.profiles for select to authenticated using (true);
create policy "Update own profile" on public.profiles for update to authenticated using (id = auth.uid());
create policy "Insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());

-- First account to sign up becomes admin; everyone gets profile + user role.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cuisine text not null default '',
  address text not null default '',
  city text not null default '',
  description text not null default '',
  price_level int not null default 2,
  phone text not null default '',
  hours text not null default '',
  accessibility_notes text not null default '',
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);
grant select on public.restaurants to anon, authenticated;
grant insert, update, delete on public.restaurants to authenticated;
grant all on public.restaurants to service_role;
alter table public.restaurants enable row level security;
create policy "Anyone reads restaurants" on public.restaurants for select to anon, authenticated using (true);
create policy "Admins insert restaurants" on public.restaurants for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update restaurants" on public.restaurants for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete restaurants" on public.restaurants for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid,
  author_name text not null default 'Guest',
  rating int not null check (rating between 1 and 5),
  body text not null default '',
  created_at timestamptz not null default now()
);
grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant all on public.reviews to service_role;
alter table public.reviews enable row level security;
create policy "Anyone reads reviews" on public.reviews for select to anon, authenticated using (true);
create policy "Users add own reviews" on public.reviews for insert to authenticated with check (user_id = auth.uid());
create policy "Owner or admin deletes reviews" on public.reviews for delete to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "Admins update reviews" on public.reviews for update to authenticated using (public.has_role(auth.uid(), 'admin'));

insert into public.restaurants (id, name, cuisine, address, city, description, price_level, phone, hours, accessibility_notes, latitude, longitude) values
('11111111-0000-0000-0000-000000000001','Harbour Lantern','Seafood','12 Mends Street, South Perth','Perth','Relaxed waterfront seafood with fish and chips, grilled barramundi and daily oysters.',2,'08 9367 1100','Daily 11am to 9pm','Step-free entrance, wide aisles, braille menu available, staff happy to read the menu aloud. Guide dogs welcome.',-31.9740,115.8510),
('11111111-0000-0000-0000-000000000002','Little Basil','Thai','48 William Street, Northbridge','Perth','Family-run Thai kitchen known for green curry, pad see ew and generous lunch specials.',1,'08 9228 2244','Tue to Sun 11:30am to 10pm','Ground floor seating, quiet corner tables, large-print menu. Guide dogs welcome.',-31.9480,115.8580),
('11111111-0000-0000-0000-000000000003','Olive & Stone','Italian','230 Hay Street, Subiaco','Perth','Wood-fired pizza and fresh pasta in a warm trattoria setting.',2,'08 9381 7788','Daily 5pm to 10pm','Single small step at entrance with ramp on request. Staff trained to describe dishes and plate layout.',-31.9470,115.8230),
('11111111-0000-0000-0000-000000000004','Green Spoon Cafe','Vegetarian','5 Market Street, Fremantle','Fremantle','Bright cafe serving plant-based breakfasts, bowls and excellent coffee.',1,'08 9335 4410','Daily 7am to 3pm','Step-free, tactile paving at door, QR menu works with screen readers. Guide dogs welcome.',-32.0550,115.7470),
('11111111-0000-0000-0000-000000000005','Sakura Lane','Japanese','99 Murray Street, Perth','Perth','Sushi train and ramen bar with fast service, ideal for a quick lunch.',2,'08 9221 3030','Mon to Sat 11am to 9pm','Counter and table seating; staff will read the conveyor items aloud on request.',-31.9530,115.8600);

insert into public.reviews (restaurant_id, author_name, rating, body) values
('11111111-0000-0000-0000-000000000001','Margaret',5,'The staff read the whole menu to me without being asked twice. Fish was perfectly crispy.'),
('11111111-0000-0000-0000-000000000001','Daniel',4,'Lovely river breeze and easy entrance with my guide dog. Gets busy on weekends.'),
('11111111-0000-0000-0000-000000000002','Priya',5,'Best green curry in Perth. Quiet enough to hold a conversation.'),
('11111111-0000-0000-0000-000000000002','Tom',4,'Large print menu was a nice touch. Portions are huge.'),
('11111111-0000-0000-0000-000000000003','Luca',4,'Great pizza. The waiter described where everything was on the plate.'),
('11111111-0000-0000-0000-000000000004','Sam',5,'Menu worked perfectly with VoiceOver. Coffee is excellent.'),
('11111111-0000-0000-0000-000000000005','Aiko',3,'Tasty ramen but the conveyor can be confusing; ask staff for help.'),
('11111111-0000-0000-0000-000000000005','Ben',4,'Quick, friendly service and good value lunch sets.');