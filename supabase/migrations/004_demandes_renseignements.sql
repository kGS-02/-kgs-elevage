-- KGS ÉLEVAGE — Migration 004 : demandes de renseignements (acheteur -> vendeur)
alter table public.inquiries add column if not exists buyer_name text;
alter table public.inquiries add column if not exists buyer_phone text;

-- Le nom et le téléphone de l'acheteur sont copiés depuis son profil (non falsifiables)
create or replace function public.inquiry_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  select full_name, phone into new.buyer_name, new.buyer_phone
  from public.profiles where id = new.buyer_id;
  new.status := 'new';
  return new;
end $$;
drop trigger if exists fill_inquiry_contact on public.inquiries;
create trigger fill_inquiry_contact before insert on public.inquiries
  for each row execute function public.inquiry_before_insert();

-- Le vendeur ne peut changer que le statut d'une demande
create or replace function public.inquiry_before_update() returns trigger language plpgsql as $$
begin
  if public.is_privileged() then return new; end if;
  new.listing_id := old.listing_id; new.buyer_id := old.buyer_id; new.seller_id := old.seller_id;
  new.message := old.message; new.buyer_name := old.buyer_name; new.buyer_phone := old.buyer_phone;
  new.created_at := old.created_at;
  return new;
end $$;
drop trigger if exists guard_inquiry_update on public.inquiries;
create trigger guard_inquiry_update before update on public.inquiries
  for each row execute function public.inquiry_before_update();
