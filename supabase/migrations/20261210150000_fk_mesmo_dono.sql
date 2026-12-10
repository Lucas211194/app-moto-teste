-- Rodagem — chaves estrangeiras amarradas ao dono
--
-- Problema: o RLS confere só o user_id da própria linha. Como as chaves
-- estrangeiras eram de uma coluna (veiculo_id → veiculos.id), um usuário podia
-- gravar um abastecimento com o SEU user_id apontando para o veículo de OUTRA
-- pessoa (ou ligar a manutenção de um a um item de plano de outro).
-- Correção: chaves compostas (id, user_id). O filho só aceita um pai do mesmo dono.
-- Idempotente: pode rodar de novo sem erro.

-- 1. Solta as chaves antigas (e as novas, se a migração já rodou antes)
alter table public.leituras_hodometro drop constraint if exists leituras_hodometro_veiculo_id_fkey;
alter table public.abastecimentos     drop constraint if exists abastecimentos_veiculo_id_fkey;
alter table public.itens_plano        drop constraint if exists itens_plano_veiculo_id_fkey;
alter table public.manutencoes        drop constraint if exists manutencoes_veiculo_id_fkey;
alter table public.manutencao_itens   drop constraint if exists manutencao_itens_manutencao_id_fkey;
alter table public.manutencao_itens   drop constraint if exists manutencao_itens_item_plano_id_fkey;

-- 2. Pais: (id, user_id) precisa ser único para servir de alvo da chave composta
alter table public.veiculos    drop constraint if exists veiculos_id_user_uniq;
alter table public.veiculos    add  constraint veiculos_id_user_uniq    unique (id, user_id);
alter table public.manutencoes drop constraint if exists manutencoes_id_user_uniq;
alter table public.manutencoes add  constraint manutencoes_id_user_uniq unique (id, user_id);
alter table public.itens_plano drop constraint if exists itens_plano_id_user_uniq;
alter table public.itens_plano add  constraint itens_plano_id_user_uniq unique (id, user_id);

-- 3. Filhos: só aceitam um pai do mesmo dono
alter table public.leituras_hodometro add constraint leituras_hodometro_veiculo_id_fkey
  foreign key (veiculo_id, user_id) references public.veiculos (id, user_id) on delete cascade;
alter table public.abastecimentos add constraint abastecimentos_veiculo_id_fkey
  foreign key (veiculo_id, user_id) references public.veiculos (id, user_id) on delete cascade;
alter table public.itens_plano add constraint itens_plano_veiculo_id_fkey
  foreign key (veiculo_id, user_id) references public.veiculos (id, user_id) on delete cascade;
alter table public.manutencoes add constraint manutencoes_veiculo_id_fkey
  foreign key (veiculo_id, user_id) references public.veiculos (id, user_id) on delete cascade;
alter table public.manutencao_itens add constraint manutencao_itens_manutencao_id_fkey
  foreign key (manutencao_id, user_id) references public.manutencoes (id, user_id) on delete cascade;
alter table public.manutencao_itens add constraint manutencao_itens_item_plano_id_fkey
  foreign key (item_plano_id, user_id) references public.itens_plano (id, user_id) on delete cascade;
