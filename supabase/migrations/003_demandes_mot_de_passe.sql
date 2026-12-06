-- KGS ÉLEVAGE — Migration 003 : demandes de mot de passe oublié (traitées par l'administrateur)

create table public.password_requests (
  id uuid primary key default gen_random_uuid(),
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  status text not null default 'open' check (status in ('open','done','dismissed')),
  handled_by uuid references public.profiles(id),
  handled_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.password_requests (status, created_at desc);

-- Limites anti-abus : 3 demandes par numéro et par jour, 100 par heure au total
create function public.password_requests_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.password_requests
      where phone = new.phone and created_at > now() - interval '1 day') >= 3 then
    raise exception 'Trop de demandes pour ce numéro, réessayez demain.';
  end if;
  if (select count(*) from public.password_requests
      where created_at > now() - interval '1 hour') >= 100 then
    raise exception 'Trop de demandes, réessayez plus tard.';
  end if;
  return new;
end $$;
create trigger rate_password_requests before insert on public.password_requests
  for each row execute function public.password_requests_limit();

alter table public.password_requests enable row level security;
create policy pr_insert on public.password_requests for insert to anon, authenticated
  with check (status = 'open');
create policy pr_admin on public.password_requests for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant insert on public.password_requests to anon, authenticated;
grant select, update, delete on public.password_requests to authenticated;
