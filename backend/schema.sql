create table public.wyniki (
  record_id bigint generated always as identity primary key,
  id text not null check (char_length(trim(id)) > 0),
  wynik integer not null check (wynik >= 0),
  created_at timestamptz not null default now()
);

alter table public.wyniki enable row level security;

create policy "Publiczny odczyt wynikow"
  on public.wyniki
  for select
  to anon
  using (true);

create policy "Publiczny zapis wynikow"
  on public.wyniki
  for insert
  to anon
  with check (char_length(trim(id)) > 0 and wynik >= 0);
