-- Create brand_settings table
create table if not exists public.brand_settings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null unique,
  logo_url text,
  primary_color text default '#4F46E5',
  secondary_color text default '#64748B',
  accent_color text default '#F59E0B',
  font_heading text default 'Inter',
  font_body text default 'Inter',
  settings jsonb default '{"logo_size": "medium", "show_logo_in_header": true}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.brand_settings enable row level security;

-- Policies
create policy "Users can view own brand settings"
  on public.brand_settings for select
  using (auth.uid() = user_id);

create policy "Users can insert own brand settings"
  on public.brand_settings for insert
  with check (auth.uid() = user_id);

create policy "Users can update own brand settings"
  on public.brand_settings for update
  using (auth.uid() = user_id);

-- Create index
create index if not exists idx_brand_settings_user_id on public.brand_settings(user_id);

-- Trigger to auto-update updated_at
drop trigger if exists update_brand_settings_updated_at on public.brand_settings;
create trigger update_brand_settings_updated_at
  before update on public.brand_settings
  for each row execute procedure update_updated_at_column();
