-- =====================================================================
-- Medizon / NewMedizon database schema
-- Run this once in the NEW Supabase project:
--   Dashboard -> SQL Editor -> New query -> paste everything -> Run
-- =====================================================================

create extension if not exists pgcrypto;

-- Allow the browser (anon key) and logged-in users to read/write.
grant usage on schema public to anon, authenticated;

-- ---------------------------------------------------------------------
-- users  (profile row linked to Supabase Auth user id)
-- ---------------------------------------------------------------------
create table if not exists public.users (
  id            uuid primary key,
  name          text,
  email         text,
  password      text,
  role          text,                         -- 'master' | 'manufacturer'
  "isAuthorized" boolean default false,
  city          text,
  created_at    timestamptz default now()
);

-- ---------------------------------------------------------------------
-- manufacturers
-- ---------------------------------------------------------------------
create table if not exists public.manufacturers (
  id          uuid primary key default gen_random_uuid(),
  name        text,
  email       text,
  user_id     uuid,
  city        text,
  created_at  timestamptz default now()
);

-- ---------------------------------------------------------------------
-- masters
-- ---------------------------------------------------------------------
create table if not exists public.masters (
  id          uuid primary key default gen_random_uuid(),
  name        text,
  email       text,
  password    text,
  user_id     uuid,
  created_at  timestamptz default now()
);

-- ---------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  "imageUrl"  text,
  created_at  timestamptz default now()
);

-- ---------------------------------------------------------------------
-- products
-- NOTE: both "returnPolicy" and return_policy are kept because the
-- frontend writes "returnPolicy" while the backend writes return_policy.
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id                  uuid primary key default gen_random_uuid(),
  name                text,
  description         text,
  mrp                 numeric default 0,
  price               numeric default 0,
  category            text,
  stock               integer default 0,
  location            text,
  company             text,
  size                text[] default '{}',
  "returnPolicy"      text default 'no',
  return_policy       text default 'no',
  "imageUrl"          text,
  "videoUrl"          text,
  manufacturer_id     text,
  manufacturer_email  text,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

-- ---------------------------------------------------------------------
-- product_order
-- ---------------------------------------------------------------------
create table if not exists public.product_order (
  id              uuid primary key default gen_random_uuid(),
  full_name       text,
  email           text,
  contact_number  text,
  address         jsonb,
  landmark        text,
  pin_code        text,
  total_amount    numeric default 0,
  payment_method  text,
  status          text default 'Order Placed',
  items           jsonb default '[]'::jsonb,
  created_at      timestamptz default now()
);

-- ---------------------------------------------------------------------
-- order_returns
-- ---------------------------------------------------------------------
create table if not exists public.order_returns (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid,
  user_email      text,
  status          text default 'pending',
  return_reason   text,
  detailed_reason text,
  refund_amount   numeric default 0,
  refund_date     timestamptz,
  processed_at    timestamptz,
  notes           text,
  created_at      timestamptz default now()
);

-- ---------------------------------------------------------------------
-- delivery_feedback
-- ---------------------------------------------------------------------
create table if not exists public.delivery_feedback (
  id                       uuid primary key default gen_random_uuid(),
  order_id                 uuid,
  user_email               text,
  timeliness_rating        integer,
  handling_rating          integer,
  professionalism_rating   integer,
  general_comments         text,
  created_at               timestamptz default now()
);

-- ---------------------------------------------------------------------
-- product_feedback
-- ---------------------------------------------------------------------
create table if not exists public.product_feedback (
  id                      uuid primary key default gen_random_uuid(),
  order_id                uuid,
  product_id              uuid,
  user_email              text,
  quality_rating          integer,
  functionality_rating    integer,
  ease_of_use_rating      integer,
  general_comments        text,
  created_at              timestamptz default now()
);

-- ---------------------------------------------------------------------
-- email_otps (hashed OTPs for signup verification)
-- ---------------------------------------------------------------------
create table if not exists public.email_otps (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  otp_hash    text not null,
  payload     jsonb not null,
  expires_at  timestamptz not null,
  attempts    integer not null default 0,
  used        boolean not null default false,
  created_at  timestamptz default now()
);
create index if not exists idx_email_otps_email on public.email_otps (email);

-- ---------------------------------------------------------------------
-- Keep RLS off so the anon key used by the app can read/write.
-- (This is a student/demo setup. Enable RLS + policies for production.)
-- ---------------------------------------------------------------------
alter table public.users              disable row level security;
alter table public.manufacturers      disable row level security;
alter table public.masters            disable row level security;
alter table public.categories         disable row level security;
alter table public.products           disable row level security;
alter table public.product_order      disable row level security;
alter table public.order_returns      disable row level security;
alter table public.delivery_feedback  disable row level security;
alter table public.product_feedback   disable row level security;

grant all on all tables    in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
grant all on all functions in schema public to anon, authenticated;

-- Helpful indexes
create index if not exists idx_products_manufacturer_id    on public.products (manufacturer_id);
create index if not exists idx_products_manufacturer_email on public.products (manufacturer_email);
create index if not exists idx_products_category           on public.products (category);
create index if not exists idx_orders_created_at           on public.product_order (created_at desc);
create index if not exists idx_returns_created_at          on public.order_returns (created_at desc);

-- =====================================================================
-- STORAGE BUCKETS  (product images & videos)
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true),
       ('product-videos', 'product-videos', true)
on conflict (id) do update set public = true;

drop policy if exists "medizon_media_read"   on storage.objects;
drop policy if exists "medizon_media_insert" on storage.objects;
drop policy if exists "medizon_media_update" on storage.objects;
drop policy if exists "medizon_media_delete" on storage.objects;

create policy "medizon_media_read" on storage.objects
  for select using (bucket_id in ('product-images','product-videos'));

create policy "medizon_media_insert" on storage.objects
  for insert with check (bucket_id in ('product-images','product-videos'));

create policy "medizon_media_update" on storage.objects
  for update using (bucket_id in ('product-images','product-videos'));

create policy "medizon_media_delete" on storage.objects
  for delete using (bucket_id in ('product-images','product-videos'));

-- Done.
