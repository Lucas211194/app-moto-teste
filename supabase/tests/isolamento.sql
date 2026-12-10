-- Teste de isolamento entre usuários (RLS + chaves compostas).
-- Cada bloco "deve falhar" precisa dar erro; se algum passar, o script para com erro.
\set ON_ERROR_STOP 1
\set A '11111111-1111-1111-1111-111111111111'
\set B '22222222-2222-2222-2222-222222222222'
insert into auth.users (id) values (:'A'), (:'B');

set role authenticated;
select set_config('request.jwt.claim.sub', :'B', false) \gset
insert into public.veiculos (nome) values ('moto da B') returning id as vb \gset
insert into public.manutencoes (veiculo_id, data) values (:'vb', current_date) returning id as mb \gset

select set_config('request.jwt.claim.sub', :'A', false) \gset
insert into public.veiculos (nome) values ('carro do A') returning id as va \gset
insert into public.itens_plano (veiculo_id, nome, intervalo_km) values (:'va', 'óleo', 1000) returning id as ia \gset

create temp table resultado (caso text, ok boolean);

do $$ begin
  if exists (select 1 from public.veiculos where nome = 'moto da B') then
    raise exception 'FALHA: A consegue ver o veículo de B';
  end if;
end $$;

-- Ataques: cada um precisa falhar
\set ON_ERROR_STOP 0
insert into public.abastecimentos (veiculo_id, data, km, litros) values (:'vb', current_date, 100, 5);
insert into resultado select 'abastecimento no veículo de B', count(*) = 0 from public.abastecimentos;
insert into public.leituras_hodometro (veiculo_id, data, km, origem) values (:'vb', current_date, 99999, 'manual');
insert into resultado select 'leitura no veículo de B', count(*) = 0 from public.leituras_hodometro;
insert into public.manutencao_itens (manutencao_id, item_plano_id) values (:'mb', :'ia');
insert into resultado select 'item ligado à manutenção de B', count(*) = 0 from public.manutencao_itens;
insert into public.veiculos (nome, user_id) values ('falso', :'B');
insert into resultado select 'linha com user_id de B', count(*) = 1 from public.veiculos;
update public.veiculos set nome = 'invadido' where id = :'vb';
update public.profiles set cidade = 'Invadida', uf = 'XX' where user_id = :'B';
delete from public.veiculos where id = :'vb';
\set ON_ERROR_STOP 1

-- Uso normal precisa funcionar
insert into public.abastecimentos (veiculo_id, data, km, litros) values (:'va', current_date, 1500, 10);

reset role;
insert into resultado select 'perfil de B intacto', count(*) = 1 from public.profiles where user_id = :'B' and cidade is null;
insert into resultado select 'veículo de B intacto', count(*) = 1 from public.veiculos where user_id = :'B' and nome = 'moto da B';

select caso, ok from resultado order by caso;
do $$ begin
  if exists (select 1 from resultado where not ok) then
    raise exception 'FALHA no isolamento entre usuários: veja a tabela acima';
  end if;
end $$;
