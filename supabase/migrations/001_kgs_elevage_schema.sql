-- =====================================================================
-- KGS ÉLEVAGE — Migration 001 : schéma, sécurité (RLS), stockage, données initiales
-- À exécuter UNE SEULE FOIS dans Supabase > SQL Editor, sur un projet vide.
-- Connexion : identifiant = e-mail technique dérivé du téléphone (voir doc),
-- l'e-mail réel (facultatif) est stocké dans profiles.email.
-- =====================================================================

-- 1. TABLES DE RÉFÉRENCE -------------------------------------------
create table public.regions (
  id smallint generated always as identity primary key,
  name text not null unique,
  slug text not null unique
);
create table public.departments (
  id int generated always as identity primary key,
  region_id smallint not null references public.regions(id) on delete restrict,
  name text not null,
  slug text not null,
  unique (region_id, slug)
);
create table public.communes (
  id int generated always as identity primary key,
  department_id int not null references public.departments(id) on delete restrict,
  name text not null,
  slug text not null,
  unique (department_id, slug)
);
create table public.categories (
  id smallint generated always as identity primary key,
  name text not null unique,
  slug text not null unique,
  sort_order smallint not null default 0,
  is_active boolean not null default true
);
create table public.subcategories (
  id int generated always as identity primary key,
  category_id smallint not null references public.categories(id) on delete cascade,
  name text not null,
  slug text not null,
  sort_order smallint not null default 0,
  is_active boolean not null default true,
  unique (category_id, slug)
);
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
create table public.offers (
  code text primary key,
  name text not null,
  kind text not null check (kind in ('featured','premium','store_pro')),
  price_fcfa integer not null check (price_fcfa >= 0),
  duration_days integer not null check (duration_days > 0),
  is_active boolean not null default true
);

-- 2. UTILISATEURS ET RÔLES -----------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 100),
  phone text unique check (phone is null or phone ~ '^\+[1-9][0-9]{7,14}$'),
  email text,
  account_type text not null default 'buyer' check (account_type in ('buyer','seller')),
  region_id smallint references public.regions(id),
  department_id int references public.departments(id),
  commune_id int references public.communes(id),
  status text not null default 'active' check (status in ('active','suspended')),
  terms_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin')),
  granted_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- 3. BOUTIQUES ET ANNONCES -----------------------------------------
create table public.seller_stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  logo_path text,
  photo_paths text[] not null default '{}',
  whatsapp text not null check (whatsapp ~ '^\+[1-9][0-9]{7,14}$'),
  phone text check (phone is null or phone ~ '^\+[1-9][0-9]{7,14}$'),
  region_id smallint references public.regions(id),
  department_id int references public.departments(id),
  commune_id int references public.communes(id),
  plan text not null default 'free' check (plan in ('free','pro')),
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  store_id uuid not null references public.seller_stores(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 120),
  slug text not null unique,
  description text not null check (char_length(description) between 10 and 5000),
  category_id smallint not null references public.categories(id),
  subcategory_id int references public.subcategories(id),
  price integer not null check (price >= 0),
  price_type text not null default 'unit' check (price_type in ('unit','kg','lot')),
  quantity integer not null default 1 check (quantity >= 0),
  unit text,
  region_id smallint not null references public.regions(id),
  department_id int references public.departments(id),
  commune_id int references public.communes(id),
  species text,
  breed text,
  sex text check (sex in ('male','female','mixed')),
  age_months integer check (age_months >= 0),
  weight_kg numeric(8,2) check (weight_kg >= 0),
  health_declared text,          -- déclaration du vendeur, PAS un certificat vétérinaire
  vaccinations_declared text,    -- déclaration du vendeur
  documents_available text,
  attributes jsonb not null default '{}',
  status text not null default 'pending' check (status in
    ('draft','pending','active','paused','reserved','sold','rejected','removed','expired')),
  rejection_reason text,
  approved_at timestamptz,
  is_featured boolean not null default false,
  featured_until timestamptz,
  views_count integer not null default 0,
  contact_clicks integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  storage_path text not null,
  position smallint not null default 0 check (position between 0 and 7),
  created_at timestamptz not null default now(),
  unique (listing_id, position)
);

-- 4. INTERACTIONS ---------------------------------------------------
create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) between 3 and 1000),
  status text not null default 'new' check (status in ('new','read','answered','closed')),
  created_at timestamptz not null default now()
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete set null,
  reported_user_id uuid references public.profiles(id) on delete set null,
  reason text not null check (char_length(reason) between 3 and 100),
  details text check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  decision text,
  handled_by uuid references public.profiles(id),
  handled_at timestamptz,
  created_at timestamptz not null default now(),
  check (listing_id is not null or reported_user_id is not null)
);

-- 5. MONÉTISATION (inactive par défaut, paiements confirmés à la main) -
create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  offer_code text not null references public.offers(code),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','active','expired','cancelled')),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.seller_stores(id) on delete cascade,
  offer_code text not null references public.offers(code),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','active','expired','cancelled')),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create table public.payment_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  promotion_id uuid references public.promotions(id),
  subscription_id uuid references public.subscriptions(id),
  amount_fcfa integer not null check (amount_fcfa >= 0),
  method text not null default 'manual' check (method in ('manual','wave','orange_money')),
  provider_reference text,       -- jamais de données bancaires
  status text not null default 'pending' check (status in ('pending','confirmed','failed','refunded')),
  confirmed_by uuid references public.profiles(id),
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  check (promotion_id is not null or subscription_id is not null)
);

-- 6. NOTIFICATIONS ET JOURNAL ADMIN ---------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id),
  action text not null,
  target_table text,
  target_id text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- 7. INDEX ----------------------------------------------------------
create index on public.listings (status, published_at desc);
create index on public.listings (category_id, subcategory_id);
create index on public.listings (region_id, department_id, commune_id);
create index on public.listings (price);
create index on public.listings (seller_id);
create index on public.listings (store_id);
create index on public.listings (is_featured, featured_until) where is_featured;
create index on public.listings using gin (to_tsvector('french', title || ' ' || description));
create index on public.listing_images (listing_id);
create index on public.favorites (listing_id);
create index on public.inquiries (seller_id, created_at desc);
create index on public.inquiries (buyer_id, created_at desc);
create index on public.reports (status, created_at desc);
create index on public.promotions (listing_id, ends_at);
create index on public.notifications (user_id, is_read);
create index on public.departments (region_id);
create index on public.communes (department_id);

-- 8. FONCTIONS ET DÉCLENCHEURS --------------------------------------
create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

do $$ declare t text; begin
  foreach t in array array['profiles','seller_stores','listings','site_settings'] loop
    execute format('create trigger touch_%1$s before update on public.%1$I
                    for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- Administrateur : uniquement via la table user_roles (jamais via un formulaire)
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;

-- Vrai pour l'éditeur SQL / le serveur (service role) et pour les admins
create function public.is_privileged() returns boolean
language sql stable as $$
  select current_user not in ('authenticated','anon') or public.is_admin();
$$;

create function public.is_active_seller() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and status = 'active' and account_type = 'seller');
$$;

create function public.approval_required() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select (value)::boolean from public.site_settings
                   where key = 'require_listing_approval'), true);
$$;

-- Création automatique du profil à l'inscription (le rôle admin n'est JAMAIS lu ici)
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone, email, account_type,
                               region_id, department_id, commune_id, terms_accepted_at)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name',''),
             split_part(coalesce(new.email,'utilisateur'),'@',1)),
    nullif(new.raw_user_meta_data->>'phone',''),
    nullif(new.raw_user_meta_data->>'contact_email',''),
    case when new.raw_user_meta_data->>'account_type' = 'seller' then 'seller' else 'buyer' end,
    nullif(new.raw_user_meta_data->>'region_id','')::smallint,
    nullif(new.raw_user_meta_data->>'department_id','')::int,
    nullif(new.raw_user_meta_data->>'commune_id','')::int,
    case when (new.raw_user_meta_data->>'terms_accepted') = 'true' then now() end
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Profil : un utilisateur ne peut pas modifier son statut
create function public.profile_before_update() returns trigger language plpgsql as $$
begin
  if public.is_privileged() then return new; end if;
  new.id := old.id; new.status := old.status;
  return new;
end $$;
create trigger guard_profile before update on public.profiles
  for each row execute function public.profile_before_update();

-- Suspendre un profil suspend sa boutique (et donc masque ses annonces)
create function public.profile_status_to_store() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    update public.seller_stores set status = new.status where owner_id = new.id;
  end if;
  return new;
end $$;
create trigger sync_store_status after update on public.profiles
  for each row execute function public.profile_status_to_store();

-- Boutique : propriétaire, offre et statut non modifiables par le vendeur
create function public.store_before_update() returns trigger language plpgsql as $$
begin
  if public.is_privileged() then return new; end if;
  new.owner_id := old.owner_id; new.plan := old.plan; new.status := old.status;
  return new;
end $$;
create trigger guard_store before update on public.seller_stores
  for each row execute function public.store_before_update();

-- Annonce : insertion (validation admin selon le réglage require_listing_approval)
create function public.listing_before_insert() returns trigger language plpgsql as $$
begin
  if public.is_privileged() then return new; end if;
  new.is_featured := false; new.featured_until := null;
  new.views_count := 0; new.contact_clicks := 0;
  new.rejection_reason := null; new.approved_at := null; new.published_at := null;
  if new.status = 'draft' then
    null;
  elsif public.approval_required() then
    new.status := 'pending';
  else
    new.status := 'active'; new.approved_at := now(); new.published_at := now();
  end if;
  return new;
end $$;
create trigger guard_listing_insert before insert on public.listings
  for each row execute function public.listing_before_insert();

-- Annonce : modification (un vendeur ne peut pas se valider lui-même)
create function public.listing_before_update() returns trigger language plpgsql as $$
begin
  if public.is_privileged() then
    if new.status = 'active' and old.status is distinct from 'active' and new.approved_at is null then
      new.approved_at := now();
      new.published_at := coalesce(new.published_at, now());
    elsif new.status in ('rejected','removed') then
      new.approved_at := null;
    end if;
    return new;
  end if;
  if old.status = 'removed' then raise exception 'Annonce retirée par la modération'; end if;
  new.seller_id := old.seller_id; new.store_id := old.store_id;
  new.is_featured := old.is_featured; new.featured_until := old.featured_until;
  new.views_count := old.views_count; new.contact_clicks := old.contact_clicks;
  new.approved_at := old.approved_at; new.published_at := old.published_at;
  new.rejection_reason := old.rejection_reason;
  if new.status is distinct from old.status then
    if new.status in ('draft','paused','reserved','sold') then
      null;
    elsif new.status = 'pending' then
      new.approved_at := null;
    elsif new.status = 'active' and old.approved_at is not null and old.status in ('paused','reserved') then
      null;
    else
      raise exception 'Changement de statut non autorisé';
    end if;
  elsif old.status = 'active' and public.approval_required()
        and (new.title, new.description, new.category_id)
            is distinct from (old.title, old.description, old.category_id) then
    new.status := 'pending'; new.approved_at := null;
  end if;
  return new;
end $$;
create trigger guard_listing_update before update on public.listings
  for each row execute function public.listing_before_update();

-- Limites anti-abus (par utilisateur)
create function public.limit_rows_per_period() returns trigger
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  execute format('select count(*) from %I.%I where %I = $1 and created_at > now() - $2::interval',
                 tg_table_schema, tg_table_name, tg_argv[0])
    into n using (to_jsonb(new)->>tg_argv[0])::uuid, tg_argv[2];
  if n >= tg_argv[1]::int then
    raise exception 'Trop de demandes, réessayez plus tard.';
  end if;
  return new;
end $$;
create trigger rate_listings before insert on public.listings
  for each row execute function public.limit_rows_per_period('seller_id','30','1 day');
create trigger rate_inquiries before insert on public.inquiries
  for each row execute function public.limit_rows_per_period('buyer_id','20','1 hour');
create trigger rate_reports before insert on public.reports
  for each row execute function public.limit_rows_per_period('reporter_id','10','1 day');

-- Compteurs de consultations et de contacts (appelés depuis le site)
create function public.register_listing_event(p_listing uuid, p_event text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_event = 'view' then
    update public.listings set views_count = views_count + 1
    where id = p_listing and status in ('active','reserved');
  elsif p_event in ('whatsapp','call') then
    update public.listings set contact_clicks = contact_clicks + 1
    where id = p_listing and status in ('active','reserved');
  end if;
end $$;
grant execute on function public.register_listing_event(uuid, text) to anon, authenticated;

-- Indicateurs du tableau de bord administrateur
create function public.admin_dashboard_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Accès refusé'; end if;
  return jsonb_build_object(
    'users',            (select count(*) from public.profiles),
    'sellers',          (select count(*) from public.profiles where account_type = 'seller'),
    'buyers',           (select count(*) from public.profiles where account_type = 'buyer'),
    'stores',           (select count(*) from public.seller_stores),
    'listings',         (select count(*) from public.listings),
    'listings_active',  (select count(*) from public.listings where status = 'active'),
    'listings_sold',    (select count(*) from public.listings where status = 'sold'),
    'listings_pending', (select count(*) from public.listings where status = 'pending'),
    'reports_open',     (select count(*) from public.reports where status = 'open'),
    'sponsored',        (select count(*) from public.listings where is_featured and featured_until > now()),
    'revenue_fcfa',     (select coalesce(sum(amount_fcfa),0) from public.payment_records where status = 'confirmed')
  );
end $$;
revoke execute on function public.admin_dashboard_stats() from public, anon;
grant execute on function public.admin_dashboard_stats() to authenticated;

-- 9. SÉCURITÉ RLS ---------------------------------------------------
-- Tables de référence : lecture publique, écriture admin
do $$ declare t text; begin
  foreach t in array array['regions','departments','communes','categories','subcategories','offers','site_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "lecture publique" on public.%I for select using (true)', t);
    execute format('create policy "ecriture admin" on public.%I for all to authenticated
                    using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

alter table public.profiles enable row level security;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid() and status = 'active') with check (id = auth.uid());
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.user_roles enable row level security;   -- aucune écriture via l'API
create policy roles_select on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

alter table public.seller_stores enable row level security;
create policy stores_select on public.seller_stores for select
  using (status = 'active' or owner_id = auth.uid() or public.is_admin());
create policy stores_insert on public.seller_stores for insert to authenticated
  with check (owner_id = auth.uid() and public.is_active_seller());
create policy stores_update_own on public.seller_stores for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy stores_delete_own on public.seller_stores for delete to authenticated
  using (owner_id = auth.uid());
create policy stores_admin on public.seller_stores for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.listings enable row level security;
create policy listings_select on public.listings for select
  using ((status in ('active','reserved','sold')
          and exists (select 1 from public.seller_stores s where s.id = store_id and s.status = 'active'))
         or seller_id = auth.uid() or public.is_admin());
create policy listings_insert on public.listings for insert to authenticated
  with check (seller_id = auth.uid() and public.is_active_seller()
              and exists (select 1 from public.seller_stores s
                          where s.id = store_id and s.owner_id = auth.uid() and s.status = 'active'));
create policy listings_update_own on public.listings for update to authenticated
  using (seller_id = auth.uid() and public.is_active_seller()) with check (seller_id = auth.uid());
create policy listings_delete_own on public.listings for delete to authenticated
  using (seller_id = auth.uid());
create policy listings_admin on public.listings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.listing_images enable row level security;
create policy images_select on public.listing_images for select
  using (exists (select 1 from public.listings l where l.id = listing_id));
create policy images_write_own on public.listing_images for all to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = auth.uid()))
  with check (exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = auth.uid()));
create policy images_admin on public.listing_images for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.favorites enable row level security;
create policy favorites_own on public.favorites for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table public.inquiries enable row level security;
create policy inquiries_insert on public.inquiries for insert to authenticated
  with check (buyer_id = auth.uid()
              and exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = inquiries.seller_id));
create policy inquiries_select on public.inquiries for select to authenticated
  using (buyer_id = auth.uid() or seller_id = auth.uid() or public.is_admin());
create policy inquiries_update_seller on public.inquiries for update to authenticated
  using (seller_id = auth.uid()) with check (seller_id = auth.uid());

alter table public.reports enable row level security;
create policy reports_insert on public.reports for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open');
create policy reports_select on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_admin());
create policy reports_admin on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.promotions enable row level security;
create policy promotions_select on public.promotions for select to authenticated
  using (public.is_admin()
         or exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = auth.uid()));
create policy promotions_admin on public.promotions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.subscriptions enable row level security;
create policy subscriptions_select on public.subscriptions for select to authenticated
  using (public.is_admin()
         or exists (select 1 from public.seller_stores s where s.id = store_id and s.owner_id = auth.uid()));
create policy subscriptions_admin on public.subscriptions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.payment_records enable row level security;
create policy payments_select on public.payment_records for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy payments_admin on public.payment_records for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.notifications enable row level security;
create policy notifications_select on public.notifications for select to authenticated
  using (user_id = auth.uid());
create policy notifications_update on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_admin on public.notifications for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.admin_logs enable row level security;
create policy logs_select on public.admin_logs for select to authenticated using (public.is_admin());
create policy logs_insert on public.admin_logs for insert to authenticated
  with check (public.is_admin() and admin_id = auth.uid());

-- 10. STOCKAGE (5 Mo max, JPEG/PNG/WebP, dossier = identifiant de l'utilisateur)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('listing-images','listing-images', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('store-media','store-media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "kgs_upload_own_folder" on storage.objects for insert to authenticated
  with check (bucket_id in ('listing-images','store-media')
              and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kgs_update_own_folder" on storage.objects for update to authenticated
  using (bucket_id in ('listing-images','store-media')
         and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kgs_delete_own_or_admin" on storage.objects for delete to authenticated
  using (bucket_id in ('listing-images','store-media')
         and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- 11. DONNÉES INITIALES ---------------------------------------------
insert into public.site_settings (key, value) values
  ('require_listing_approval', 'true'),
  ('monetization_enabled', 'false');

insert into public.offers (code, name, kind, price_fcfa, duration_days) values
  ('featured_7d',   'Mise en avant 7 jours',            'featured',  1000,  7),
  ('premium_30d',   'Annonce Premium 30 jours',         'premium',   2500, 30),
  ('store_pro_30d', 'Boutique professionnelle (mois)',  'store_pro', 5000, 30);

insert into public.regions (name, slug) values
  ('Dakar','dakar'), ('Thiès','thies'), ('Diourbel','diourbel'), ('Fatick','fatick'),
  ('Kaffrine','kaffrine'), ('Kaolack','kaolack'), ('Kolda','kolda'), ('Kédougou','kedougou'),
  ('Matam','matam'), ('Saint-Louis','saint-louis'), ('Sédhiou','sedhiou'),
  ('Tambacounda','tambacounda'), ('Ziguinchor','ziguinchor'), ('Louga','louga');
-- Départements et communes : à importer depuis une source officielle (ANSD) — non inventés ici.

insert into public.categories (name, slug, sort_order) values
  ('Volailles','volailles',1), ('Bovins','bovins',2), ('Ovins','ovins',3), ('Caprins','caprins',4),
  ('Autres animaux','autres-animaux',5), ('Produits d''élevage','produits-elevage',6),
  ('Alimentation animale','alimentation-animale',7), ('Matériel et équipements','materiel-equipements',8);

insert into public.subcategories (category_id, name, slug, sort_order)
select c.id, v.name, v.slug, v.ord from (values
  ('volailles','Poulets de chair','poulets-de-chair',1), ('volailles','Poules pondeuses','poules-pondeuses',2),
  ('volailles','Poussins','poussins',3), ('volailles','Coqs','coqs',4), ('volailles','Dindes','dindes',5),
  ('volailles','Canards','canards',6), ('volailles','Autres volailles','autres-volailles',7),
  ('bovins','Vaches','vaches',1), ('bovins','Bœufs','boeufs',2), ('bovins','Taureaux','taureaux',3), ('bovins','Veaux','veaux',4),
  ('ovins','Moutons','moutons',1), ('ovins','Béliers','beliers',2), ('ovins','Brebis','brebis',3),
  ('caprins','Chèvres','chevres',1), ('caprins','Boucs','boucs',2),
  ('autres-animaux','Lapins','lapins',1), ('autres-animaux','Autres espèces autorisées','autres-especes',2),
  ('produits-elevage','Œufs','oeufs',1), ('produits-elevage','Lait','lait',2), ('produits-elevage','Miel','miel',3),
  ('produits-elevage','Autres produits autorisés','autres-produits',4),
  ('alimentation-animale','Provende','provende',1), ('alimentation-animale','Aliment pour volaille','aliment-volaille',2),
  ('alimentation-animale','Aliment pour bovins','aliment-bovins',3),
  ('alimentation-animale','Aliment pour ovins et caprins','aliment-ovins-caprins',4),
  ('materiel-equipements','Mangeoires','mangeoires',1), ('materiel-equipements','Abreuvoirs','abreuvoirs',2),
  ('materiel-equipements','Couveuses','couveuses',3), ('materiel-equipements','Matériel vétérinaire autorisé','materiel-veterinaire',4),
  ('materiel-equipements','Équipements d''élevage','equipements-elevage',5)
) as v(cat, name, slug, ord) join public.categories c on c.slug = v.cat;

-- 12. PREMIER ADMINISTRATEUR (manuel, jamais depuis le site) ----------
-- 1) Supabase > Authentication > Users > Add user (e-mail + mot de passe fort, "Auto confirm")
-- 2) Puis exécuter, en remplaçant l'e-mail :
-- insert into public.user_roles (user_id, role)
-- select id, 'admin' from auth.users where email = 'VOTRE_EMAIL_ADMIN';
