-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- 1. Create Trips Table
create table if not exists public.trips (
    id uuid default uuid_generate_v4() primary key,
    slug text not null unique,
    title text,
    start_date date,
    end_date date,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Memories Table
create table if not exists public.memories (
    id uuid default uuid_generate_v4() primary key,
    trip_id uuid references public.trips(id) on delete cascade,
    author_id uuid, -- nullable for now if we don't have auth users yet
    title text,
    description text,
    mood text,
    date timestamp with time zone,
    location jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    last_interaction_at timestamp with time zone default timezone('utc'::text, now())
);

-- 3. Create Photos Table
create table if not exists public.photos (
    id uuid default uuid_generate_v4() primary key,
    trip_id uuid references public.trips(id) on delete cascade,
    memory_id uuid references public.memories(id) on delete set null,
    city text,
    storage_path text not null,
    public_url text not null,
    taken_at timestamp with time zone,
    latitude double precision,
    longitude double precision,
    confidence text, -- 'high', 'low'
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Create Trip Record (if not exists)
insert into public.trips (slug, title, start_date, end_date)
values ('india-2024-2026', 'The Trail: India', '2024-01-01', '2026-12-31')
on conflict (slug) do nothing;

-- 5. Storage Buckets should be created via Dashboard usually, 
-- but we can try to insert into storage.buckets if permissions allow.
-- insert into storage.buckets (id, name, public) values ('trip-photos', 'trip-photos', true) on conflict (id) do nothing;
