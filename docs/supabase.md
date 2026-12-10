# Configuração do Supabase

O que precisa ser feito no painel (supabase.com/dashboard), além das migrações.

Projeto: `tpgkhjgnnyehumgyszbt` · plano grátis · região us-west-2 (Estados Unidos).

## Projeto

- [ ] **Renomear o projeto** para `minha-moto` (Settings → General). Ele foi criado com o nome errado, `app-hqs-mangas`. A URL não muda.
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
- [ ] **Google**: ligar com o Client ID e o Secret do Google Cloud Console. No Google, cadastrar a URL de retorno `https://tpgkhjgnnyehumgyszbt.supabase.co/auth/v1/callback`
- [ ] Opcional: **CAPTCHA** (Cloudflare Turnstile) no cadastro e login, contra robôs

## Authentication → Rate Limits

- [ ] Conferir os limites padrão (e-mails por hora, tentativas de login e cadastro por IP) e baixar se forem altos para um app pequeno

## Authentication → Emails

- [ ] **SMTP próprio** (ex.: Resend ou Brevo, ambos com plano grátis). O e-mail padrão do Supabase só envia para membros da equipe do projeto e tem limite muito baixo, então sem isso cadastro e "esqueci a senha" não funcionam para outras pessoas
- [ ] Traduzir os modelos de e-mail (confirmação, redefinir senha, troca de e-mail) para português

## Sua conta do Supabase

- [ ] Ligar a **verificação em duas etapas** (Account → Security)
- [ ] Não convidar ninguém para a organização sem necessidade (privilégios administrativos)

## Backups

O plano grátis não oferece backup para baixar. O commit 12 cria uma rotina
(GitHub Actions + `pg_dump`) que salva uma cópia criptografada do banco toda semana.
