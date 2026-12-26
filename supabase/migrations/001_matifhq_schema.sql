-- =============================================================================
-- MatifHQ Database Schema & Row Level Security Migration (PostgreSQL / Supabase)
-- Legal Operator: Matif Creative Studio
-- IMPORTANT: Review and apply via Supabase SQL Editor or CLI before production.
-- Never expose SUPABASE_SERVICE_ROLE_KEY in frontend code.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'support', 'founder_admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. BRANDS
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,48}$'),
  description text default '',
  mode text not null default 'Hybrid Brand' check (mode in ('Product Vendor', 'Service Provider', 'Hybrid Brand')),
  logo_url text,
  whatsapp_number text,
  contact_email text,
  location text,
  is_published boolean not null default true,
  is_suspended boolean not null default false,
  invoice_seq integer not null default 1,
  receipt_seq integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_brands_owner on public.brands(owner_id);
create index if not exists idx_brands_slug on public.brands(slug);

-- 3. BRAND MEMBERSHIPS (RBAC ready for teams)
create table if not exists public.brand_memberships (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'manager', 'staff')),
  created_at timestamptz not null default now(),
  unique (brand_id, user_id)
);

-- 4. BRAND SETTINGS
create table if not exists public.brand_settings (
  brand_id uuid primary key references public.brands(id) on delete cascade,
  currency text not null default 'NGN' check (currency in ('NGN', 'USD', 'GBP')),
  bank_name text default '',
  account_number text default '',
  account_name text default '',
  payment_instructions text default 'Pay directly into the bank account above and share your transfer confirmation so we can issue your official receipt.',
  default_tax_rate numeric(5,2) not null default 0,
  invoice_prefix text not null default 'INV',
  receipt_prefix text not null default 'RCT',
  storefront_headline text default '',
  updated_at timestamptz not null default now()
);

-- 5. CUSTOMERS
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  whatsapp text,
  address text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_customers_brand on public.customers(brand_id);

-- 6. COLLECTIONS (Collection Drops)
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  title text not null,
  description text default '',
  cover_image_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_collections_brand on public.collections(brand_id);

-- 7. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  title text not null,
  description text default '',
  price numeric(14,2) not null default 0 check (price >= 0),
  image_url text,
  gallery_urls text[] default '{}',
  in_stock boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_brand on public.products(brand_id);

-- 8. COLLECTION_PRODUCTS (many-to-many ordered)
create table if not exists public.collection_products (
  collection_id uuid not null references public.collections(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (collection_id, product_id)
);

-- 9. STUDIO SERIES PROJECTS
create table if not exists public.studio_projects (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  title text not null,
  category text default 'Brand Showcase',
  description text default '',
  starting_price numeric(14,2) default 0 check (starting_price >= 0),
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_studio_projects_brand on public.studio_projects(brand_id);

-- 10. STUDIO PROJECT MEDIA
create table if not exists public.studio_project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.studio_projects(id) on delete cascade,
  media_url text not null,
  caption text default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 11. INVOICES (non-custodial direct vendor payment tracking)
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  invoice_number text not null,
  customer_name text not null,
  customer_email text,
  customer_phone text,
  currency text not null default 'NGN' check (currency in ('NGN', 'USD', 'GBP')),
  subtotal numeric(14,2) not null default 0,
  discount_amount numeric(14,2) not null default 0,
  delivery_fee numeric(14,2) not null default 0,
  tax_rate numeric(5,2) not null default 0,
  tax_amount numeric(14,2) not null default 0,
  total_amount numeric(14,2) not null default 0,
  amount_paid numeric(14,2) not null default 0,
  status text not null default 'Issued' check (status in ('Draft', 'Issued', 'Outstanding', 'Partially Paid', 'Fully Paid', 'Cancelled')),
  issue_date date not null default current_date,
  due_date date,
  bank_name_snapshot text,
  account_number_snapshot text,
  account_name_snapshot text,
  payment_instructions text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (brand_id, invoice_number)
);

create index if not exists idx_invoices_brand on public.invoices(brand_id);
create index if not exists idx_invoices_status on public.invoices(brand_id, status);

-- 12. INVOICE ITEMS
create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  quantity numeric(10,2) not null default 1 check (quantity > 0),
  unit_price numeric(14,2) not null default 0 check (unit_price >= 0),
  line_total numeric(14,2) not null default 0
);

-- 13. PAYMENTS (vendor-confirmed payment records; MatifHQ does NOT custody funds)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0),
  method text not null default 'Bank Transfer',
  reference text,
  payment_date date not null default current_date,
  vendor_confirmed boolean not null default true,
  confirmed_by uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_invoice on public.payments(invoice_id);

-- 14. RECEIPTS
create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  payment_id uuid references public.payments(id) on delete set null,
  receipt_number text not null,
  amount_received numeric(14,2) not null,
  balance_remaining numeric(14,2) not null default 0,
  payment_date date not null default current_date,
  status text not null default 'Vendor Confirmed',
  png_url text,
  created_at timestamptz not null default now(),
  unique (brand_id, receipt_number)
);

-- 15. VENDOR POLICIES
create table if not exists public.vendor_policies (
  brand_id uuid primary key references public.brands(id) on delete cascade,
  refunds_and_returns text default '',
  cancellations text default '',
  delivery_and_shipping text default '',
  exchanges text default '',
  booking_and_appointments text default '',
  payment_terms text default '',
  warranty text default '',
  updated_at timestamptz not null default now()
);

-- 16. LEGAL DOCUMENTS (Platform Policies managed by Matif Creative Studio)
create table if not exists public.legal_documents (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text default '',
  body text not null,
  version text not null default '1.0',
  status text not null default 'draft' check (status in ('draft', 'published')),
  effective_date date not null default current_date,
  updated_at timestamptz not null default now()
);

-- 17. USER POLICY ACCEPTANCES
create table if not exists public.user_policy_acceptances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  document_slug text not null references public.legal_documents(slug) on delete cascade,
  document_version text not null,
  accepted_at timestamptz not null default now()
);

-- 18. PRIVACY REQUESTS (NDPA 2023 data rights workflow)
create table if not exists public.privacy_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  requester_email text not null,
  request_type text not null check (request_type in ('access', 'rectification', 'erasure', 'portability', 'objection')),
  details text,
  status text not null default 'submitted' check (status in ('submitted', 'in_review', 'completed', 'rejected')),
  created_at timestamptz not null default now()
);

-- 19. CONSENT RECORDS
create table if not exists public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  consent_type text not null,
  granted boolean not null default false,
  recorded_at timestamptz not null default now()
);

-- 20. SECURITY AUDIT LOGS
create table if not exists public.security_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  resource_type text,
  resource_id text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 21. SUPPORT & COMPLAINTS
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  brand_id uuid references public.brands(id) on delete set null,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz not null default now()
);

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================
create or replace function public.is_brand_member(target_brand uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.brands b
    where b.id = target_brand and b.owner_id = auth.uid()
  ) or exists (
    select 1 from public.brand_memberships bm
    where bm.brand_id = target_brand and bm.user_id = auth.uid()
  );
$$;

create or replace function public.is_founder_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'founder_admin'
  );
$$;

-- Auto-create profile row on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.brands enable row level security;
alter table public.brand_memberships enable row level security;
alter table public.brand_settings enable row level security;
alter table public.customers enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.collection_products enable row level security;
alter table public.studio_projects enable row level security;
alter table public.studio_project_media enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;
alter table public.receipts enable row level security;
alter table public.vendor_policies enable row level security;
alter table public.legal_documents enable row level security;
alter table public.user_policy_acceptances enable row level security;
alter table public.privacy_requests enable row level security;
alter table public.consent_records enable row level security;
alter table public.security_audit_logs enable row level security;
alter table public.support_tickets enable row level security;

-- Profiles
create policy "profiles_select_self_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_founder_admin());
create policy "profiles_update_self" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

-- Brands (published readable publicly for storefronts)
create policy "brands_public_read" on public.brands
  for select using ((is_published and not is_suspended) or owner_id = auth.uid() or public.is_founder_admin());
create policy "brands_insert_owner" on public.brands
  for insert with check (owner_id = auth.uid());
create policy "brands_update_owner_or_admin" on public.brands
  for update using (owner_id = auth.uid() or public.is_founder_admin());
create policy "brands_delete_owner" on public.brands
  for delete using (owner_id = auth.uid() or public.is_founder_admin());

-- Brand-scoped private tables
create policy "memberships_member_or_admin" on public.brand_memberships
  for all using (public.is_brand_member(brand_id) or public.is_founder_admin());

create policy "settings_member_write" on public.brand_settings
  for all using (public.is_brand_member(brand_id) or public.is_founder_admin());

create policy "customers_member_only" on public.customers
  for all using (public.is_brand_member(brand_id) or public.is_founder_admin());

create policy "invoices_member_only" on public.invoices
  for all using (public.is_brand_member(brand_id) or public.is_founder_admin());

create policy "invoice_items_member_only" on public.invoice_items
  for all using (
    exists (
      select 1 from public.invoices i
      where i.id = invoice_id and (public.is_brand_member(i.brand_id) or public.is_founder_admin())
    )
  );

create policy "payments_member_only" on public.payments
  for all using (public.is_brand_member(brand_id) or public.is_founder_admin());

create policy "receipts_member_only" on public.receipts
  for all using (public.is_brand_member(brand_id) or public.is_founder_admin());

-- Storefront-visible brand catalog tables
create policy "collections_public_or_member" on public.collections
  for select using (is_published or public.is_brand_member(brand_id) or public.is_founder_admin());
create policy "collections_member_write" on public.collections
  for all using (public.is_brand_member(brand_id)) with check (public.is_brand_member(brand_id));

create policy "products_public_or_member" on public.products
  for select using (is_published or public.is_brand_member(brand_id) or public.is_founder_admin());
create policy "products_member_write" on public.products
  for all using (public.is_brand_member(brand_id)) with check (public.is_brand_member(brand_id));

create policy "collection_products_read" on public.collection_products
  for select using (true);
create policy "collection_products_write" on public.collection_products
  for all using (
    exists (select 1 from public.collections c where c.id = collection_id and public.is_brand_member(c.brand_id))
  );

create policy "studio_projects_public_or_member" on public.studio_projects
  for select using (is_published or public.is_brand_member(brand_id) or public.is_founder_admin());
create policy "studio_projects_member_write" on public.studio_projects
  for all using (public.is_brand_member(brand_id)) with check (public.is_brand_member(brand_id));

create policy "studio_media_read" on public.studio_project_media
  for select using (true);
create policy "studio_media_write" on public.studio_project_media
  for all using (
    exists (select 1 from public.studio_projects sp where sp.id = project_id and public.is_brand_member(sp.brand_id))
  );

create policy "vendor_policies_public_read" on public.vendor_policies
  for select using (true);
create policy "vendor_policies_member_write" on public.vendor_policies
  for all using (public.is_brand_member(brand_id)) with check (public.is_brand_member(brand_id));

-- Legal & compliance
create policy "legal_docs_public_read" on public.legal_documents
  for select using (status = 'published' or public.is_founder_admin());
create policy "legal_docs_admin_write" on public.legal_documents
  for all using (public.is_founder_admin()) with check (public.is_founder_admin());

create policy "policy_acceptances_self" on public.user_policy_acceptances
  for all using (user_id = auth.uid() or public.is_founder_admin());

create policy "privacy_requests_self_or_admin" on public.privacy_requests
  for all using (user_id = auth.uid() or public.is_founder_admin());

create policy "consent_records_self_or_admin" on public.consent_records
  for all using (user_id = auth.uid() or public.is_founder_admin());

create policy "audit_logs_admin_only" on public.security_audit_logs
  for select using (public.is_founder_admin());
create policy "audit_logs_insert_authenticated" on public.security_audit_logs
  for insert with check (auth.uid() is not null);

create policy "support_tickets_self_or_admin" on public.support_tickets
  for all using (user_id = auth.uid() or public.is_founder_admin());

-- =============================================================================
-- STORAGE BUCKETS (create in Supabase Dashboard or run below)
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('brand-assets', 'brand-assets', true), ('showcase-media', 'showcase-media', true)
on conflict (id) do nothing;

create policy "public_read_brand_assets" on storage.objects
  for select using (bucket_id in ('brand-assets', 'showcase-media'));

create policy "auth_upload_own_folder" on storage.objects
  for insert with check (
    bucket_id in ('brand-assets', 'showcase-media')
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "auth_delete_own_folder" on storage.objects
  for delete using (
    bucket_id in ('brand-assets', 'showcase-media')
    and auth.uid()::text = (storage.foldername(name))[1]
  );
