-- Minha Moto — schema inicial
-- Regras gerais:
--   * toda tabela tem user_id e RLS: cada pessoa só lê e escreve as próprias linhas;
--   * datas sem hora usam o tipo date; dinheiro e litros usam numeric (nunca float);
--   * o km atual do veículo é mantido pelo banco a partir das leituras do hodômetro.

-- ─────────────────────────── Perfis ───────────────────────────
create table public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  nome       text,
  -- Só cidade e UF. Coordenadas nunca são gravadas (ver /api/localizacao).
  cidade     text,
  uf         char(2) check (uf ~ '^[A-Z]{2}$'),
  created_at timestamptz not null default now()
);

-- Cria o perfil automaticamente quando alguém se cadastra
create function public.criar_perfil_novo_usuario()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (user_id, nome)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'));
  return new;
end;
$$;

create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil_novo_usuario();

-- ─────────────────────────── Veículos ───────────────────────────
create table public.veiculos (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome       text not null check (char_length(nome) between 1 and 80),
  placa      text check (placa ~ '^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$'),
  km_atual   integer check (km_atual >= 0),
  foto_path  text, -- caminho no bucket privado "fotos-veiculos"
  created_at timestamptz not null default now()
);
create index veiculos_user_idx on public.veiculos (user_id);

-- ─────────────────────── Leituras do hodômetro ───────────────────────
-- Cada registro (abastecimento, manutenção ou leitura manual) gera no máximo
-- UMA leitura, ligada por (origem, ref_id). Editar o registro atualiza a
-- leitura; excluir o registro remove a leitura (sem duplicatas).
create table public.leituras_hodometro (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  veiculo_id uuid not null references public.veiculos (id) on delete cascade,
  data       date not null,
  km         integer not null check (km >= 0),
  origem     text not null check (origem in ('manual', 'abastecimento', 'manutencao')),
  ref_id     uuid,
  created_at timestamptz not null default now()
);
create index leituras_veiculo_data_idx on public.leituras_hodometro (veiculo_id, data);
create unique index leituras_origem_ref_uniq on public.leituras_hodometro (origem, ref_id)
  where ref_id is not null;

-- km_atual = maior leitura registrada
create function public.atualizar_km_atual()
returns trigger
language plpgsql
security invoker set search_path = ''
as $$
declare
  alvo uuid := coalesce(new.veiculo_id, old.veiculo_id);
begin
  update public.veiculos v
     set km_atual = (select max(l.km) from public.leituras_hodometro l where l.veiculo_id = alvo)
   where v.id = alvo;
  return null;
end;
$$;

create trigger leituras_atualizam_km
  after insert or update or delete on public.leituras_hodometro
  for each row execute function public.atualizar_km_atual();

-- ─────────────────────────── Abastecimentos ───────────────────────────
create table public.abastecimentos (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  veiculo_id   uuid not null references public.veiculos (id) on delete cascade,
  data         date not null,
  km           integer not null check (km >= 0),
  litros       numeric(6, 2) not null check (litros > 0),
  valor_total  numeric(8, 2) check (valor_total >= 0),
  preco_litro  numeric(8, 3) generated always as (round(valor_total / litros, 3)) stored,
  tanque_cheio boolean not null default true,
  posto        text check (char_length(posto) <= 80),
  created_at   timestamptz not null default now()
);
create index abastecimentos_veiculo_data_idx on public.abastecimentos (veiculo_id, data desc);

-- ─────────────────────────── Plano de manutenção ───────────────────────────
create table public.itens_plano (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  veiculo_id      uuid not null references public.veiculos (id) on delete cascade,
  nome            text not null check (char_length(nome) between 1 and 80),
  intervalo_km    integer check (intervalo_km > 0),
  intervalo_meses integer check (intervalo_meses > 0),
  -- true = vence em múltiplos fixos de km (revisões de 5.000 em 5.000)
  marco_fixo      boolean not null default false,
  -- última vez feito ANTES de usar o app (o histórico cobre o resto)
  ultima_data     date,
  ultimo_km       integer check (ultimo_km >= 0),
  ordem           integer not null default 0,
  created_at      timestamptz not null default now(),
  check (intervalo_km is not null or intervalo_meses is not null)
);
create index itens_plano_veiculo_idx on public.itens_plano (veiculo_id, ordem);

-- ─────────────────────────── Manutenções ───────────────────────────
create table public.manutencoes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  veiculo_id uuid not null references public.veiculos (id) on delete cascade,
  data       date not null,
  km         integer check (km >= 0),
  descricao  text check (char_length(descricao) <= 500),
  valor      numeric(8, 2) check (valor >= 0),
  oficina    text check (char_length(oficina) <= 80),
  created_at timestamptz not null default now()
);
create index manutencoes_veiculo_data_idx on public.manutencoes (veiculo_id, data desc);

create table public.manutencao_itens (
  manutencao_id uuid not null references public.manutencoes (id) on delete cascade,
  item_plano_id uuid not null references public.itens_plano (id) on delete cascade,
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (manutencao_id, item_plano_id)
);
create index manutencao_itens_item_idx on public.manutencao_itens (item_plano_id);

-- ─────────────────────────── Remover leitura junto com o registro ───────────────────────────
create function public.remover_leitura_do_registro()
returns trigger
language plpgsql
security invoker set search_path = ''
as $$
begin
  delete from public.leituras_hodometro
   where ref_id = old.id and origem = tg_argv[0];
  return old;
end;
$$;

create trigger abastecimento_remove_leitura
  after delete on public.abastecimentos
  for each row execute function public.remover_leitura_do_registro('abastecimento');

create trigger manutencao_remove_leitura
  after delete on public.manutencoes
  for each row execute function public.remover_leitura_do_registro('manutencao');

-- ─────────────────────────── Row Level Security ───────────────────────────
alter table public.profiles           enable row level security;
alter table public.veiculos           enable row level security;
alter table public.leituras_hodometro enable row level security;
alter table public.abastecimentos     enable row level security;
alter table public.itens_plano        enable row level security;
alter table public.manutencoes        enable row level security;
alter table public.manutencao_itens   enable row level security;

create policy "dono do perfil" on public.profiles
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "dono" on public.veiculos
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "dono" on public.leituras_hodometro
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "dono" on public.abastecimentos
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "dono" on public.itens_plano
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "dono" on public.manutencoes
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "dono" on public.manutencao_itens
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ─────────────────────────── Fotos (Storage) ───────────────────────────
-- Bucket privado; cada pessoa só acessa a pasta com o próprio id: <user_id>/arquivo.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos-veiculos', 'fotos-veiculos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "fotos do dono" on storage.objects
  for all to authenticated
  using (bucket_id = 'fotos-veiculos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'fotos-veiculos' and (storage.foldername(name))[1] = (select auth.uid())::text);
