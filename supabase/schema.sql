-- TechOrbit Supabase schema (PostgreSQL). Keep PDF objects in a private Storage bucket;
-- only server routes using the service role may issue short-lived signed URLs.
create extension if not exists pgcrypto;

create type public.app_role as enum ('learner', 'super_admin', 'content_manager', 'support_staff');
create type public.content_status as enum ('draft', 'published', 'archived');
create type public.access_type as enum ('free', 'paid', 'membership');
create type public.order_status as enum ('pending', 'paid', 'refunded', 'failed', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  email text not null unique,
  role public.app_role not null default 'learner',
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  category text not null,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  price_cents integer not null default 0 check (price_cents >= 0),
  access_type public.access_type not null default 'free',
  popularity_score integer not null default 0,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text not null default '',
  position integer not null check (position > 0),
  unique (course_id, position)
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  title text not null,
  content text not null default '',
  position integer not null check (position > 0),
  is_preview boolean not null default false,
  status public.content_status not null default 'published',
  unique (module_id, position)
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  subject text not null,
  topic text not null default '',
  format text not null default 'pdf',
  access_type public.access_type not null default 'free',
  price_cents integer not null default 0 check (price_cents >= 0),
  status public.content_status not null default 'draft',
  current_version integer not null default 1 check (current_version > 0),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.note_versions (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes(id) on delete cascade,
  version integer not null check (version > 0),
  storage_key text not null unique,
  file_size_bytes bigint not null check (file_size_bytes > 0),
  page_count integer,
  mime_type text not null default 'application/pdf',
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (note_id, version)
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan_type text not null check (plan_type in ('free', 'single_course', 'bundle', 'all_access')),
  price_cents integer not null default 0 check (price_cents >= 0),
  currency char(3) not null default 'INR',
  access_days integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  status public.order_status not null default 'pending',
  currency char(3) not null default 'INR',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  tax_cents integer not null default 0 check (tax_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  coupon_code text,
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  course_id uuid references public.courses(id),
  note_id uuid references public.notes(id),
  plan_id uuid references public.plans(id),
  title_snapshot text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  check (num_nonnulls(course_id, note_id, plan_id) = 1)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  provider text not null,
  provider_order_id text unique,
  provider_payment_id text unique,
  status text not null default 'pending' check (status in ('pending', 'authorized', 'captured', 'failed', 'refunded')),
  amount_cents integer not null check (amount_cents >= 0),
  currency char(3) not null default 'INR',
  idempotency_key text not null unique,
  signature_verified_at timestamptz,
  webhook_event_id text unique,
  created_at timestamptz not null default now()
);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  plan_id uuid not null references public.plans(id),
  order_id uuid references public.orders(id),
  status text not null check (status in ('pending', 'active', 'expired', 'cancelled')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  course_id uuid references public.courses(id),
  note_id uuid references public.notes(id),
  membership_id uuid references public.memberships(id),
  source text not null check (source in ('purchase', 'membership', 'admin')),
  reason text,
  granted_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  check (num_nonnulls(course_id, note_id, membership_id) = 1)
);
create unique index entitlements_course_user on public.entitlements(user_id, course_id) where course_id is not null;
create unique index entitlements_note_user on public.entitlements(user_id, note_id) where note_id is not null;
create unique index entitlements_membership_user on public.entitlements(user_id, membership_id) where membership_id is not null;

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('fixed', 'percent')),
  discount_value integer not null check (discount_value > 0 and (discount_type <> 'percent' or discount_value <= 100)),
  starts_at timestamptz,
  ends_at timestamptz,
  redemption_limit integer,
  redemption_count integer not null default 0,
  minimum_cart_cents integer not null default 0,
  is_active boolean not null default true,
  stackable boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.coupon_redemptions (
  coupon_id uuid not null references public.coupons(id),
  user_id uuid not null references public.profiles(id),
  order_id uuid not null unique references public.orders(id),
  redeemed_at timestamptz not null default now(),
  primary key (coupon_id, user_id, order_id)
);

create table public.learning_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in (
    'course_view', 'lesson_start', 'lesson_complete', 'pdf_open', 'pdf_page_view',
    'add_to_cart', 'checkout_start', 'purchase_success', 'membership_change'
  )),
  user_id uuid references public.profiles(id) on delete set null,
  course_id uuid references public.courses(id) on delete set null,
  lesson_id uuid references public.lessons(id) on delete set null,
  note_id uuid references public.notes(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  session_id text,
  page_number integer,
  referrer text,
  created_at timestamptz not null default now()
);

create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id),
  action text not null,
  target_type text not null,
  target_id text,
  reason text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  position integer not null default 0,
  status public.content_status not null default 'draft',
  updated_at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  status public.content_status not null default 'draft',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create index courses_status_category on public.courses(status, category);
create index notes_status_subject on public.notes(status, subject);
create index orders_user_created on public.orders(user_id, created_at desc);
create index analytics_events_created_type on public.analytics_events(created_at, event_type);
create index analytics_events_course_created on public.analytics_events(course_id, created_at);
create index audit_log_created on public.admin_audit_log(created_at desc);

create function public.can_access_lesson(target_lesson_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.lessons l
    join public.course_modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    where l.id = target_lesson_id
      and l.status = 'published'
      and c.status = 'published'
      and (
        l.is_preview
        or c.access_type = 'free'
        or exists (select 1 from public.entitlements e where e.user_id = auth.uid() and e.course_id = c.id)
        or exists (
          select 1 from public.memberships ms join public.plans p on p.id = ms.plan_id
          where ms.user_id = auth.uid() and ms.status = 'active'
            and (ms.ends_at is null or ms.ends_at > now())
            and p.plan_type = 'all_access'
        )
      )
  )
$$;

create function public.current_app_role()
returns public.app_role
language sql stable security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and status = 'active'
$$;

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.lessons enable row level security;
alter table public.notes enable row level security;
alter table public.note_versions enable row level security;
alter table public.plans enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.memberships enable row level security;
alter table public.entitlements enable row level security;
alter table public.coupons enable row level security;
alter table public.learning_progress enable row level security;
alter table public.analytics_events enable row level security;
alter table public.admin_audit_log enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.faqs enable row level security;
alter table public.announcements enable row level security;

create policy "Profiles are visible to their owner or staff" on public.profiles for select
  using (id = auth.uid() or public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Profiles can be updated by their owner" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid() and role = public.current_app_role());

create policy "Published courses are public" on public.courses for select
  using (status = 'published' or public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Published modules are public" on public.course_modules for select
  using (exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
    or public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Published lessons and previews are public" on public.lessons for select
  using ((status = 'published' and public.can_access_lesson(id))
    or public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Published note metadata is visible" on public.notes for select
  using (status = 'published' or public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Note versions are staff-only" on public.note_versions for select
  using (public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Active plans are visible" on public.plans for select
  using (is_active or public.current_app_role() in ('super_admin', 'content_manager'));

create policy "Learners read their orders" on public.orders for select
  using (user_id = auth.uid() or public.current_app_role() in ('super_admin', 'support_staff'));
create policy "Learners read their order items" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
    or public.current_app_role() in ('super_admin', 'support_staff'));
create policy "Payment data is staff-only" on public.payments for select
  using (public.current_app_role() in ('super_admin', 'support_staff'));
create policy "Learners read their memberships" on public.memberships for select
  using (user_id = auth.uid() or public.current_app_role() in ('super_admin', 'support_staff'));
create policy "Learners read their entitlements" on public.entitlements for select
  using (user_id = auth.uid() or public.current_app_role() in ('super_admin', 'support_staff'));
create policy "Users read their progress" on public.learning_progress for select
  using (user_id = auth.uid() or public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Users update their progress" on public.learning_progress for insert
  with check (user_id = auth.uid() and public.can_access_lesson(lesson_id));
create policy "Users update accessible progress" on public.learning_progress for update
  using (user_id = auth.uid() and public.can_access_lesson(lesson_id))
  with check (user_id = auth.uid() and public.can_access_lesson(lesson_id));
create policy "Users delete their progress" on public.learning_progress for delete
  using (user_id = auth.uid());
create policy "Analytics is staff-readable" on public.analytics_events for select
  using (public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Audit log is staff-readable" on public.admin_audit_log for select
  using (public.current_app_role() in ('super_admin', 'support_staff'));
create policy "Active FAQs are public" on public.faqs for select
  using (status = 'published' or public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Active announcements are public" on public.announcements for select
  using (status = 'published' or public.current_app_role() in ('super_admin', 'content_manager', 'support_staff'));
create policy "Coupon redemptions are private" on public.coupon_redemptions for select
  using (user_id = auth.uid() or public.current_app_role() in ('super_admin', 'support_staff'));

-- Writes for payments, entitlements, coupon redemption, content management, and audit events
-- should go through server code with authenticated role checks; never trust browser status fields.
