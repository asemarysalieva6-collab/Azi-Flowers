create table if not exists public.products (
  id text primary key,
  name text not null,
  detail text not null default '',
  description text not null default '',
  price bigint not null,
  image text not null default '',
  tag text not null default '',
  category text not null default '',
  is_available boolean not null default true,
  flower_types jsonb not null default '[]'::jsonb,
  occasions jsonb not null default '[]'::jsonb,
  size_format text not null default '',
  colors jsonb not null default '[]'::jsonb,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id text primary key,
  data bytea not null,
  content_type text not null default 'image/jpeg',
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  name text not null,
  phone text not null,
  address text not null,
  notes text not null default '',
  items jsonb not null default '[]'::jsonb,
  subtotal bigint not null,
  delivery_fee bigint not null,
  total bigint not null,
  delivery_date text not null default '',
  delivery_slot text not null default '',
  status text not null default 'new',
  notification_status text not null default 'pending',
  telegram_message_id bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders add column if not exists customer_id text;
alter table public.orders add column if not exists customer_email text not null default '';
create index if not exists orders_customer on public.orders (customer_id);

create table if not exists public.reservations (
  id text primary key,
  name text not null,
  phone text not null,
  product_id text not null,
  product_name text not null,
  unit_price bigint not null,
  quantity integer not null,
  date text not null,
  time text not null,
  wishes text not null default '',
  status text not null default 'pending',
  notification_status text not null default 'pending',
  telegram_message_id bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id text primary key,
  product_id text not null,
  rating integer not null,
  name text not null,
  text text not null,
  tags jsonb not null default '[]'::jsonb,
  photos jsonb not null default '[]'::jsonb,
  verified_buyer boolean not null default false,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id text primary key,
  title text not null,
  excerpt text not null default '',
  body text not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscribers (
  email text primary key,
  locale text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.customers (
  id text primary key,
  email text not null unique,
  name text not null,
  phone text not null,
  password_hash text not null,
  session_version integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  key text primary key,
  value text not null
);

alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.reservations enable row level security;
alter table public.reviews enable row level security;
alter table public.posts enable row level security;
alter table public.subscribers enable row level security;
alter table public.customers enable row level security;
alter table public.settings enable row level security;
