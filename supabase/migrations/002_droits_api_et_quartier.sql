-- KGS ÉLEVAGE — Migration 002 : droits d'accès à l'API + champ « quartier ou localité »
-- À exécuter après 001. Depuis le 30 octobre 2026, Supabase n'accorde plus automatiquement
-- les droits sur les nouvelles tables : on les accorde ici, table par table (le RLS filtre les lignes).

grant usage on schema public to anon, authenticated;

grant select on
  public.regions, public.departments, public.communes,
  public.categories, public.subcategories, public.offers, public.site_settings,
  public.seller_stores, public.listings, public.listing_images
to anon;

grant select, insert, update, delete on
  public.regions, public.departments, public.communes,
  public.categories, public.subcategories, public.offers, public.site_settings,
  public.seller_stores, public.listings, public.listing_images,
  public.promotions, public.subscriptions, public.payment_records,
  public.notifications
to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select, insert, update on public.inquiries, public.reports to authenticated;
grant select, insert on public.admin_logs to authenticated;
grant usage, select on all sequences in schema public to authenticated;

alter table public.listings add column if not exists locality text
  check (locality is null or char_length(locality) <= 100);
