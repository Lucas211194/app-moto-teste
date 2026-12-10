-- Rodagem — tipo do veículo e limites do perfil
--
-- * veiculos.tipo: o app atende moto, carro e outros (define ícone e plano padrão).
-- * profiles: nome e cidade ganham limite de tamanho (espelha a validação do app).
--   A localização continua sendo SÓ cidade + UF; não existe coluna de coordenada.

alter table public.veiculos
  add column if not exists tipo text not null default 'moto';
alter table public.veiculos drop constraint if exists veiculos_tipo_check;
alter table public.veiculos
  add constraint veiculos_tipo_check check (tipo in ('moto', 'carro', 'outro'));

-- Ajusta dados antigos antes de criar os limites
update public.profiles set nome = nullif(left(btrim(nome), 80), '') where nome is not null;
update public.profiles set cidade = null, uf = null where cidade is null or uf is null;

-- O gatilho de cadastro copia o nome do Google: corta em 80 e ignora vazio,
-- senão um nome longo travaria a criação da conta.
create or replace function public.criar_perfil_novo_usuario()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (user_id, nome)
  values (
    new.id,
    nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')), 80), '')
  );
  return new;
end;
$$;

alter table public.profiles drop constraint if exists profiles_nome_tamanho;
alter table public.profiles
  add constraint profiles_nome_tamanho check (nome is null or char_length(nome) between 1 and 80);
alter table public.profiles drop constraint if exists profiles_cidade_tamanho;
alter table public.profiles
  add constraint profiles_cidade_tamanho check (cidade is null or char_length(cidade) between 2 and 80);
-- Cidade e UF andam juntas
alter table public.profiles drop constraint if exists profiles_cidade_uf;
alter table public.profiles
  add constraint profiles_cidade_uf check ((cidade is null) = (uf is null));
