# Os 40 requisitos de segurança e conformidade

Situação de cada item no Minha Moto.

✅ pronto · 🔜 entra no commit indicado · 📝 depende de uma ação do dono do projeto · ➖ não se aplica (app gratuito, sem pagamentos e sem anúncios)

> Esta lista ajuda a não esquecer nada, mas não garante conformidade legal.
> Antes de abrir o app para o público, vale uma revisão dos textos legais por um advogado.

## Segurança técnica

| #   | Requisito                 | Situação     | Onde / como                                                                                                                      |
| --- | ------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Autenticação segura       | 🔜 4 · 📝    | Supabase Auth, sessão em cookie HttpOnly via `@supabase/ssr`, confirmação de e-mail. Configurações em [supabase.md](supabase.md) |
| 2   | Controle de acesso        | ✅           | RLS em todas as tabelas e no bucket; anon sem acesso a tabelas (`permissoes_api.sql`); rotas protegidas no commit 4              |
| 3   | Criptografia de dados     | ✅           | Em trânsito: HTTPS. Em repouso: disco criptografado pelo Supabase (AES-256)                                                      |
| 4   | HTTPS / TLS               | ✅           | HSTS e `upgrade-insecure-requests` em `next.config.ts`; a hospedagem fornece TLS                                                 |
| 5   | Hashing de senhas         | ✅           | Feito pelo Supabase Auth (bcrypt); o app nunca vê nem guarda senha                                                               |
| 6   | SQL injection             | ✅           | Só consultas parametrizadas pela API; funções com `search_path = ''`                                                             |
| 7   | XSS / CSRF                | ✅           | CSP, `frame-ancestors 'none'`, React escapando saída, cookies SameSite, Server Actions com verificação de origem                 |
| 8   | Rate limiting             | 🔜 4, 5 · 📝 | Limites do Supabase Auth; limite próprio na rota `/api/localizacao` (commit 5)                                                   |
| 9   | Proteção de APIs          | ✅           | Chave publicável + RLS; validação com Zod no servidor; chave secreta nunca no front                                              |
| 10  | Auditoria de dependências | ✅           | `npm audit` no CI + Dependabot semanal                                                                                           |

## LGPD e privacidade

| #   | Requisito                | Situação            | Onde / como                                                                                                  |
| --- | ------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------ |
| 11  | Política de privacidade  | ✅ rascunho · 🔜 11 | [privacidade.md](privacidade.md); vira página `/privacidade` no commit 11                                    |
| 12  | Bases legais             | ✅                  | Tabela da seção 2 da política                                                                                |
| 13  | Minimização de dados     | ✅                  | Placa e foto opcionais; coordenadas nunca gravadas, só cidade/UF                                             |
| 14  | Finalidades documentadas | ✅                  | Tabela da seção 2 da política                                                                                |
| 15  | Gestão de consentimento  | 🔜 4, 5             | Aceite dos termos no cadastro (com data registrada); localização só depois de tocar no botão                 |
| 16  | Política de cookies      | ✅                  | Só cookies essenciais de sessão (seção 4 da política), por isso não precisa de banner                        |
| 17  | Direitos dos titulares   | ✅ · 🔜 11          | Ver, corrigir, exportar e excluir em **Minha conta**; e-mail para o resto                                    |
| 18  | Exclusão de dados        | ✅ · 🔜 11          | Função `excluir_minha_conta()` com exclusão em cascata; fotos apagadas pela API antes                        |
| 19  | Retenção de dados        | ✅                  | Seção 5 da política                                                                                          |
| 20  | Contratos com operadores | 📝                  | Os termos do Supabase, Google e da hospedagem já incluem acordo de proteção de dados (DPA); guardar os links |

## Consumidor e transparência

| #   | Requisito                   | Situação            | Onde / como                                                                                              |
| --- | --------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------- |
| 21  | Termos de uso               | ✅ rascunho · 🔜 11 | [termos-de-uso.md](termos-de-uso.md); vira página `/termos`                                              |
| 22  | Transparência de preços     | ✅                  | Termos, seção 2: o app é gratuito                                                                        |
| 23  | Cobranças transparentes     | ➖                  | Não há cobranças                                                                                         |
| 24  | Cancelamento de assinaturas | ➖                  | Não há assinaturas; excluir a conta é imediato                                                           |
| 25  | Política de reembolso       | ➖                  | Nada é cobrado                                                                                           |
| 26  | Identificação do fornecedor | 📝                  | Nome e contato do responsável nos termos e na política (preencher os colchetes)                          |
| 27  | Publicidade transparente    | ➖                  | Não há anúncios                                                                                          |
| 28  | Depoimentos autênticos      | ➖                  | Não há depoimentos; se houver, só reais e com autorização                                                |
| 29  | Licenças de uso             | ✅ · 📝             | Fontes com licença OFL incluída; dependências com licenças abertas; escolher a licença do próprio código |
| 30  | Transparência sobre IA      | ✅                  | README, seção "Uso de IA": o app não envia dados a serviços de IA                                        |

## Operação e governança

| #   | Requisito                   | Situação | Onde / como                                                                                   |
| --- | --------------------------- | -------- | --------------------------------------------------------------------------------------------- |
| 31  | Backups automatizados       | 🔜 12    | Rotina semanal com `pg_dump` no GitHub Actions                                                |
| 32  | Logs seguros                | ✅       | Regra no [SECURITY.md](../SECURITY.md): nada de dados pessoais ou tokens em logs              |
| 33  | Monitoramento de ameaças    | 📝       | Security Advisor e logs de Auth do Supabase; alertas do GitHub (Dependabot e secret scanning) |
| 34  | Resposta a incidentes       | ✅       | Plano em 4 passos no SECURITY.md                                                              |
| 35  | Notificação de incidentes   | ✅       | Aviso aos usuários e à ANPD em até 3 dias úteis (Res. CD/ANPD nº 15/2024)                     |
| 36  | Testes de segurança         | ✅ · 🔜  | Testes das regras de cálculo; teste de RLS (um usuário não lê dados do outro) no commit 4     |
| 37  | Revisão de código           | ✅       | CI obrigatório + modelo de pull request com checklist de segurança                            |
| 38  | Privilégios administrativos | 📝       | Só o dono no Supabase e na hospedagem, com verificação em duas etapas                         |
| 39  | Gestão de vulnerabilidades  | ✅       | SECURITY.md com canal privado de reporte; Dependabot                                          |
| 40  | Auditoria de conformidade   | ✅       | Este documento, revisado a cada release                                                       |
