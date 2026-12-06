// Database tables. Created automatically on first use (every statement is "if not exists").
export const SCHEMA = `
-- Unfelt store database. Safe to run more than once.
create table if not exists orders (
  id                 bigserial primary key,
  number             text not null unique,
  token              text not null unique,
  status             text not null default 'pending',   -- pending | paid | refunded | partially_refunded | failed
  email              text,
  name               text,
  phone              text,
  shipping           jsonb,
  lines              jsonb not null,
  gifts              jsonb not null default '[]',
  promo_code         text,
  subtotal_cents     integer not null,
  discount_cents     integer not null default 0,
  protection_cents   integer not null default 0,
  total_cents        integer not null,
  upsell_total_cents integer not null default 0,
  currency           text not null default 'usd',
  stripe_pi          text unique,
  stripe_customer    text,
  payment_method     text,
  last_error         text,
  disputed           boolean not null default false,
  fulfillment_status text not null default 'unfulfilled', -- unfulfilled | shipped | delivered | cancelled
  carrier            text,
  tracking_number    text,
  shipped_at         timestamptz,
  notes              text,
  created_at         timestamptz not null default now(),
  paid_at            timestamptz
);
create index if not exists orders_status_created on orders (status, created_at desc);
create index if not exists orders_email on orders (lower(email));

alter table orders add column if not exists payment_type text;
alter table orders add column if not exists shipping_cents integer not null default 0;

create table if not exists order_upsells (
  id           bigserial primary key,
  order_id     bigint not null references orders(id) on delete cascade,
  step         integer not null,
  offer_key    text not null,
  title        text not null,
  handles      jsonb not null,
  amount_cents integer not null,
  stripe_pi    text unique,
  status       text not null default 'pending',  -- pending | succeeded | failed | refunded
  error        text,
  created_at   timestamptz not null default now(),
  unique (order_id, step)
);

create table if not exists download_links (
  id            bigserial primary key,
  token         text not null unique,
  object_key    text not null,
  label         text,
  disposition   text not null default 'attachment', -- attachment | inline
  order_id      bigint references orders(id) on delete cascade,
  expires_at    timestamptz,
  max_downloads integer,
  downloads     integer not null default 0,
  last_used_at  timestamptz,
  revoked       boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists download_links_order on download_links (order_id);

create table if not exists subscribers (
  email      text primary key,
  source     text,
  created_at timestamptz not null default now()
);

create table if not exists stripe_events (
  id         text primary key,
  type       text not null,
  created_at timestamptz not null default now()
);
`;
