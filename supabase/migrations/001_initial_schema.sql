-- My Daktari: initial schema
-- Run in Supabase SQL Editor (or via Supabase CLI)

-- ---------------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  daily_calorie_goal int not null default 2000 check (daily_calorie_goal between 500 and 10000),
  dietary_preferences text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Meals
-- ---------------------------------------------------------------------------
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  calories int not null check (calories >= 0 and calories <= 10000),
  protein_g numeric(6, 1),
  carbs_g numeric(6, 1),
  fat_g numeric(6, 1),
  notes text,
  image_url text,
  logged_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index meals_user_logged_at_idx on public.meals (user_id, logged_at desc);

-- ---------------------------------------------------------------------------
-- Blog posts (public read)
-- ---------------------------------------------------------------------------
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text not null,
  cover_image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index blog_posts_published_idx on public.blog_posts (published_at desc nulls last);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.meals enable row level security;
alter table public.blog_posts enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can view own meals"
  on public.meals for select
  using (auth.uid() = user_id);

create policy "Users can insert own meals"
  on public.meals for insert
  with check (auth.uid() = user_id);

create policy "Users can update own meals"
  on public.meals for update
  using (auth.uid() = user_id);

create policy "Users can delete own meals"
  on public.meals for delete
  using (auth.uid() = user_id);

create policy "Anyone can read published blog posts"
  on public.blog_posts for select
  using (published_at is not null);

-- ---------------------------------------------------------------------------
-- Storage: food images
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('food-images', 'food-images', true)
on conflict (id) do nothing;

create policy "Users can upload own food images"
  on storage.objects for insert
  with check (
    bucket_id = 'food-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Public read food images"
  on storage.objects for select
  using (bucket_id = 'food-images');

create policy "Users can delete own food images"
  on storage.objects for delete
  using (
    bucket_id = 'food-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ---------------------------------------------------------------------------
-- Seed blog posts
-- ---------------------------------------------------------------------------
insert into public.blog_posts (title, slug, excerpt, content, published_at) values
(
  'Understanding your daily calorie budget',
  'daily-calorie-budget',
  'How to set a realistic goal and stay consistent without burnout.',
  'Your calorie budget is the number of calories you aim to eat each day to support your goals—whether that is weight loss, maintenance, or muscle gain.

A practical starting point for many adults is 1,800–2,400 kcal per day, but your height, activity level, and goals matter. Track for two weeks, adjust by 100–200 kcal, and focus on trends rather than single days.

Pair calorie awareness with protein and vegetables: you will feel fuller and make better choices without obsessive counting.',
  now()
),
(
  'Portion sizes for common Kenyan meals',
  'kenyan-meal-portions',
  'Ugali, chapati, githeri, and more—what a serving usually looks like on the plate.',
  'Local dishes are nutritious and familiar; calories mostly come from portion size and cooking fat.

**Ugali:** a fist-sized portion is often 200–250 kcal; larger plates can double that.
**Chapati:** one medium chapati is roughly 120–150 kcal; two is common at a meal.
**Sukuma wiki:** lightly sautéed greens are low calorie; watch oil used in frying.
**Githeri:** a cup of beans and maize mix is often 250–350 kcal depending on beans-to-maize ratio.

Use photos in your food log to learn your usual portions over time.',
  now()
),
(
  'Smart snacking when calories are tight',
  'smart-snacking',
  'Low-effort snacks that fit a calorie deficit without leaving you hungry.',
  'When you have 150–300 kcal left for a snack, prioritize protein and fiber: they keep you satisfied longer.

Good options: boiled eggs, plain yogurt, a small handful of peanuts, fruit with tea (unsweetened), or leftover vegetables from lunch.

Avoid drinking your calories—sugary sodas and large juices add up quickly. Water, tea, or black coffee are zero-calorie companions that help appetite control.',
  now()
);
