-- Rodagem — capacidade do tanque (para estimar a autonomia)
-- Opcional, em litros. O RLS de veiculos (dono) já cobre a coluna nova.
alter table public.veiculos
  add column if not exists capacidade_tanque numeric(5, 2);
alter table public.veiculos drop constraint if exists veiculos_capacidade_tanque_check;
alter table public.veiculos
  add constraint veiculos_capacidade_tanque_check
  check (capacidade_tanque is null or (capacidade_tanque > 0 and capacidade_tanque <= 500));
