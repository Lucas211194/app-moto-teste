-- Minha Moto — permissões da API de Dados
--
-- O projeto foi criado com "conceder acesso à API para novas tabelas" DESLIGADO,
-- então cada tabela precisa de GRANT explícito. Regras:
--   * anon (visitante sem login) não acessa nenhuma tabela;
--   * authenticated recebe só o necessário, e o RLS ainda filtra por dono.

revoke all on all tables in schema public from anon;

grant select, insert, update on public.profiles to authenticated;

grant select, insert, update, delete on
  public.veiculos,
  public.leituras_hodometro,
  public.abastecimentos,
  public.itens_plano,
  public.manutencoes,
  public.manutencao_itens
to authenticated;
