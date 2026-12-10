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
