-- Create case study status enum
do $$ begin
  create type case_study_status as enum ('draft', 'published', 'archived');
exception
  when duplicate_object then null;
end $$;

-- Create case_studies table
create table if not exists public.case_studies (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  slug text not null,
  status case_study_status default 'draft',
  content jsonb default '{}',
  research jsonb default '{}',
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  unique(user_id, slug)
);

-- Enable RLS
alter table public.case_studies enable row level security;

-- Policies for authenticated users (own case studies)
create policy "Users can view own case studies"
  on public.case_studies for select
  using (auth.uid() = user_id);

create policy "Users can create case studies"
  on public.case_studies for insert
  with check (auth.uid() = user_id);

create policy "Users can update own case studies"
  on public.case_studies for update
  using (auth.uid() = user_id);

create policy "Users can delete own case studies"
  on public.case_studies for delete
  using (auth.uid() = user_id);

-- Policy for public access to published case studies
create policy "Anyone can view published case studies"
  on public.case_studies for select
  using (status = 'published');

-- Create indexes
create index if not exists idx_case_studies_user_id on public.case_studies(user_id);
create index if not exists idx_case_studies_slug on public.case_studies(user_id, slug);
create index if not exists idx_case_studies_status on public.case_studies(status);

-- Function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Trigger to auto-update updated_at
drop trigger if exists update_case_studies_updated_at on public.case_studies;
create trigger update_case_studies_updated_at
  before update on public.case_studies
  for each row execute procedure update_updated_at_column();
