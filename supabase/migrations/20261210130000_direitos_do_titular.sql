-- Minha Moto — direitos do titular (LGPD, art. 18)
--
-- Exclusão da conta pelo próprio usuário. Apaga a linha em auth.users; o
-- "on delete cascade" de todas as tabelas remove perfil, veículos, leituras,
-- abastecimentos, plano e manutenções junto.
--
-- As FOTOS não são apagadas por aqui: o Supabase não permite apagar arquivos do
-- Storage via SQL. O app apaga a pasta <user_id>/ do bucket "fotos-veiculos"
-- pela API de Storage ANTES de chamar esta função (ver docs/privacidade.md).
--
-- A exportação dos dados (portabilidade) não precisa de função: o próprio app
-- lê as tabelas com a sessão do usuário, e o RLS garante que só vêm os dados dele.

create function public.excluir_minha_conta()
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'não autenticado' using errcode = '42501';
  end if;

  delete from auth.users where id = uid;
end;
$$;

comment on function public.excluir_minha_conta() is
  'Exclui a conta de quem chamou e, em cascata, todos os dados dela (LGPD art. 18, VI).';

-- Só quem está logado pode chamar, e só apaga a própria conta (usa auth.uid()).
revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;

-- Registro do aceite dos termos e da política de privacidade (prova do consentimento).
-- Preenchido no cadastro por e-mail ou no primeiro acesso com Google.
alter table public.profiles
  add column termos_aceitos_em timestamptz,
  add column termos_versao     text check (char_length(termos_versao) <= 20);
