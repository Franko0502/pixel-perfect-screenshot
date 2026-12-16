-- Casa Tibia: diagnósticos terminados y pedidos de contacto.
-- El público (rol anon) solo puede insertar filas; nunca leerlas, cambiarlas ni borrarlas.

create table public.diagnosticos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  comuna text check (comuna in ('Linares', 'Talca', 'Curicó', 'Maule', 'Otra')),
  calle text check (char_length(calle) <= 200),
  respuestas jsonb not null check (jsonb_typeof(respuestas) = 'object' and pg_column_size(respuestas) < 2000),
  resultado jsonb check (pg_column_size(resultado) < 20000),
  fotos_tomadas smallint not null default 0 check (fotos_tomadas between 0 and 6),
  acompanante boolean not null default false,
  es_prueba boolean not null default false
);

create table public.contactos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  diagnostico_id uuid references public.diagnosticos (id) on delete set null,
  nombre text not null check (char_length(btrim(nombre)) between 2 and 80),
  telefono text not null check (telefono ~ '^[0-9]{8,15}$'),
  camino text not null check (camino in ('subsidio', 'directa')),
  comuna text check (comuna in ('Linares', 'Talca', 'Curicó', 'Maule', 'Otra')),
  es_prueba boolean not null default false
);

create index contactos_diagnostico_id_idx on public.contactos (diagnostico_id);

alter table public.diagnosticos enable row level security;
alter table public.contactos enable row level security;

revoke all on public.diagnosticos from anon, authenticated;
revoke all on public.contactos from anon, authenticated;
grant insert on public.diagnosticos to anon, authenticated;
grant insert on public.contactos to anon, authenticated;

create policy "publico_inserta_diagnosticos" on public.diagnosticos
  for insert to anon, authenticated with check (es_prueba = false);
create policy "publico_inserta_contactos" on public.contactos
  for insert to anon, authenticated with check (es_prueba = false);
