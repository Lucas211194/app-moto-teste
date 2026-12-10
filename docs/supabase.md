# Configuração do Supabase

O que precisa ser feito no painel (supabase.com/dashboard), além das migrações.

Projeto: `tpgkhjgnnyehumgyszbt` · plano grátis · região us-west-2 (Estados Unidos).

## Projeto

- [x] **Renomear o projeto** para `minha-moto` (Settings → General). Ele foi criado com o nome errado, `app-hqs-mangas`. A URL não muda.
- [x] RLS automático em tabelas novas ligado
- [x] Acesso automático da API a tabelas novas **desligado** (as permissões estão em `20261210125000_permissoes_api.sql`)
- [ ] Aplicar as migrações de `supabase/migrations/` em ordem

## Authentication → URL Configuration

- [ ] **Site URL**: a URL de produção (por enquanto `http://localhost:3000`)
- [ ] **Redirect URLs**: `http://localhost:3000/**` e `https://SEU-DOMINIO/**`

## Authentication → Sign In / Providers

- [ ] **E-mail**: ligado, com **"Confirm email"** ligado
- [ ] **Senha**: mínimo de 8 caracteres, exigindo letras e números
- [ ] **Leaked password protection** (bloqueia senhas que já vazaram): ligar se o plano permitir
- [x] **Google**: ligar com o Client ID e o Secret do Google Cloud Console. No Google, cadastrar a URL de retorno `https://tpgkhjgnnyehumgyszbt.supabase.co/auth/v1/callback`
- [ ] Opcional: **CAPTCHA** (Cloudflare Turnstile) no cadastro e login, contra robôs

## Authentication → Rate Limits

- [ ] Conferir os limites padrão (e-mails por hora, tentativas de login e cadastro por IP) e baixar se forem altos para um app pequeno

## Authentication → Emails

- [x] **SMTP próprio** (Brevo, `smtp-relay.brevo.com:587`; ex.: Resend ou Brevo, ambos com plano grátis). O e-mail padrão do Supabase só envia para membros da equipe do projeto e tem limite muito baixo, então sem isso cadastro e "esqueci a senha" não funcionam para outras pessoas
- [ ] Traduzir os modelos de e-mail (confirmação, redefinir senha, troca de e-mail) para português
- [ ] Trocar o link dos modelos para o formato `token_hash`. Assim o link funciona mesmo se a pessoa abrir o e-mail em outro aparelho (o formato padrão só funciona no mesmo navegador em que ela pediu):

  | Modelo               | Link                                                                                     |
  | -------------------- | ---------------------------------------------------------------------------------------- |
  | Confirm signup       | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/`              |
  | Reset password       | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/nova-senha` |
  | Change email address | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email_change&next=/`       |

  Sem essa troca o app continua funcionando pelo `/auth/callback`, mas só no mesmo navegador.

## Sua conta do Supabase

- [ ] Ligar a **verificação em duas etapas** (Account → Security)
- [ ] Não convidar ninguém para a organização sem necessidade (privilégios administrativos)

## Backups

O plano grátis não oferece backup para baixar. O commit 12 cria uma rotina
(GitHub Actions + `pg_dump`) que salva uma cópia criptografada do banco toda semana.
