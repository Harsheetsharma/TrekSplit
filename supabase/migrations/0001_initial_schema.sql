create extension if not exists "pgcrypto";

create type public.member_role as enum ('owner', 'admin', 'member');
create type public.expense_category as enum ('food', 'travel', 'stay', 'equipment', 'emergency', 'miscellaneous');
create type public.split_mode as enum ('equal', 'percentage', 'custom', 'shares');
create type public.invitation_status as enum ('pending', 'accepted', 'revoked', 'expired');
create type public.settlement_status as enum ('suggested', 'paid', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  is_guest boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  description text,
  banner_url text,
  location text,
  start_date date,
  end_date date,
  default_currency text not null default 'INR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.trip_members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null,
  email text,
  role public.member_role not null default 'member',
  joined_at timestamptz not null default now(),
  unique (trip_id, user_id)
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  description text,
  amount numeric(14,2) not null check (amount > 0),
  currency text not null,
  converted_amount numeric(14,2) not null check (converted_amount > 0),
  category public.expense_category not null,
  expense_date date not null,
  paid_by_member_id uuid not null references public.trip_members(id),
  receipt_url text,
  split_mode public.split_mode not null,
  tags text[] not null default '{}',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expense_participants (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  member_id uuid not null references public.trip_members(id) on delete cascade,
  share_amount numeric(14,2) not null check (share_amount >= 0),
  percentage numeric(6,3),
  shares numeric(10,3),
  unique (expense_id, member_id)
);

create table public.settlements (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  from_member_id uuid not null references public.trip_members(id),
  to_member_id uuid not null references public.trip_members(id),
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'INR',
  status public.settlement_status not null default 'suggested',
  settled_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  invited_by uuid references auth.users(id) on delete set null,
  email text,
  role public.member_role not null default 'member',
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  status public.invitation_status not null default 'pending',
  expires_at timestamptz not null default now() + interval '14 days',
  created_at timestamptz not null default now()
);

create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index trips_owner_id_idx on public.trips(owner_id);
create index trip_members_trip_id_idx on public.trip_members(trip_id);
create index expenses_trip_id_date_idx on public.expenses(trip_id, expense_date desc);
create index expense_participants_expense_id_idx on public.expense_participants(expense_id);
create index settlements_trip_id_idx on public.settlements(trip_id);

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_participants enable row level security;
alter table public.settlements enable row level security;
alter table public.invitations enable row level security;
alter table public.activity_log enable row level security;

create or replace function public.is_trip_member(target_trip uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.trip_members
    where trip_id = target_trip and user_id = auth.uid()
  );
$$;

create or replace function public.can_manage_trip(target_trip uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.trip_members
    where trip_id = target_trip and user_id = auth.uid() and role in ('owner', 'admin')
  );
$$;

create policy "profiles_self_select" on public.profiles for select using (id = auth.uid());
create policy "profiles_self_update" on public.profiles for update using (id = auth.uid());

create policy "trips_member_select" on public.trips for select using (public.is_trip_member(id) or owner_id = auth.uid());
create policy "trips_owner_insert" on public.trips for insert with check (owner_id = auth.uid());
create policy "trips_admin_update" on public.trips for update using (public.can_manage_trip(id) or owner_id = auth.uid());
create policy "trips_owner_delete" on public.trips for delete using (owner_id = auth.uid());

create policy "members_select" on public.trip_members for select using (public.is_trip_member(trip_id));
create policy "members_manage" on public.trip_members for all using (public.can_manage_trip(trip_id)) with check (public.can_manage_trip(trip_id));

create policy "expenses_select" on public.expenses for select using (public.is_trip_member(trip_id));
create policy "expenses_insert" on public.expenses for insert with check (public.is_trip_member(trip_id));
create policy "expenses_update" on public.expenses for update using (public.is_trip_member(trip_id));
create policy "expenses_delete" on public.expenses for delete using (public.can_manage_trip(trip_id));

create policy "participants_select" on public.expense_participants
for select using (exists (select 1 from public.expenses e where e.id = expense_id and public.is_trip_member(e.trip_id)));
create policy "participants_mutate" on public.expense_participants
for all using (exists (select 1 from public.expenses e where e.id = expense_id and public.is_trip_member(e.trip_id)))
with check (exists (select 1 from public.expenses e where e.id = expense_id and public.is_trip_member(e.trip_id)));

create policy "settlements_member_select" on public.settlements for select using (public.is_trip_member(trip_id));
create policy "settlements_member_insert" on public.settlements for insert with check (public.is_trip_member(trip_id));
create policy "settlements_member_update" on public.settlements for update using (public.is_trip_member(trip_id));

create policy "invitations_manage" on public.invitations for all using (public.can_manage_trip(trip_id)) with check (public.can_manage_trip(trip_id));
create policy "activity_member_select" on public.activity_log for select using (public.is_trip_member(trip_id));
create policy "activity_member_insert" on public.activity_log for insert with check (public.is_trip_member(trip_id));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.add_trip_owner_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.trip_members (trip_id, user_id, display_name, email, role)
  select new.id, new.owner_id, coalesce(p.full_name, p.email, 'Owner'), p.email, 'owner'
  from public.profiles p
  where p.id = new.owner_id;
  return new;
end;
$$;

create trigger on_trip_created
after insert on public.trips
for each row execute function public.add_trip_owner_member();

alter publication supabase_realtime add table public.trips;
alter publication supabase_realtime add table public.trip_members;
alter publication supabase_realtime add table public.expenses;
alter publication supabase_realtime add table public.expense_participants;
alter publication supabase_realtime add table public.settlements;
