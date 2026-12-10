---
name: security-guard
description: Regras de segurança do Rodagem (OWASP MASVS-L1 + LGPD). Consulte ANTES de criar ou alterar rotas, Server Actions, tabelas/migrações, políticas RLS, upload de arquivos, login/sessão, geolocalização ou qualquer código que leia ou grave dados do usuário.
---

# Security Guard — Rodagem

Checklist obrigatório. Se uma regra não puder ser cumprida, pare e avise o usuário.

## 1. Credenciais (M1)

- No navegador só `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`).
- Nunca `sb_secret_…`, `service_role`, SMTP, Client Secret do Google ou token em código, `NEXT_PUBLIC_*`, docs ou commits. Variável nova → `.env.example` com valor falso.
- Lógica que precise de chave secreta: só no servidor (`import "server-only"`) ou Edge Function.
- `.env*` fica no `.gitignore` (exceto `.env.example`).

## 2. Autorização e banco (M3)

- Toda tabela nova em `supabase/migrations/` (nunca editar migração já aplicada; criar outra):
  - `user_id uuid not null default auth.uid() references auth.users (id) on delete cascade`
  - `enable row level security` + política `for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))`
  - `grant` explícito só para `authenticated`; `anon` sem acesso.
  - Chave estrangeira para tabela de outro dono possível → composta: `foreign key (pai_id, user_id) references pai (id, user_id)` (o pai precisa de `unique (id, user_id)`).
- Funções: `security invoker set search_path = ''`. `security definer` só com `auth.uid()` interno, `revoke … from public, anon`.
- Storage: caminho `<user_id>/…`, bucket privado, política por `storage.foldername(name)[1] = auth.uid()::text`, URL assinada curta.
- O front nunca decide permissão sozinho: Server Action/rota confere `supabase.auth.getUser()` (nunca `getSession()` no servidor).
- Toda migração nova: rodar `supabase/tests/isolamento.sql` (CI job `banco`) e acrescentar o caso da tabela nova.

## 3. Validação (M4)

- Toda Server Action/rota de escrita: `dadosDoForm(formData, [lista branca])` + `z.strictObject` (`src/lib/auth/validacao.ts` como modelo).
- Limites em tudo: `.max()` em strings, faixa em números, datas `AAAA-MM-DD`; espelhar os `check` do banco.
- Nunca repassar o objeto do form direto para `.insert()`/`.update()`; montar o objeto campo a campo. `user_id` nunca vem do cliente.
- Redirecionamento com parâmetro (`next`): sempre `destinoSeguro()`.

## 4. Sessão e transporte (M5/M9)

- Login só pelo fluxo oficial do Supabase (`@supabase/ssr`, cookies, PKCE). Google via `signInWithOAuth` no navegador + `/auth/callback`.
- Nada de token, sessão ou dado pessoal em `localStorage`/`sessionStorage`. Única exceção: a fila offline de abastecimentos no IndexedDB (`src/lib/offline`), ligada ao `userId`, apagada ao enviar e ao sair (`limparDadosLocais`). Service worker (`public/sw.js`) nunca guarda `/api`, `/auth` nem respostas de POST; páginas em cache só as da lista `PAGINAS_OFFLINE`.
- Links de e-mail usam `NEXT_PUBLIC_SITE_URL` (obrigatória em produção); nunca montar URL a partir de `Host`/`X-Forwarded-Host`.
- Cabeçalhos de `next.config.ts` (CSP, HSTS, nosniff, frame DENY) não podem ser afrouxados; origem nova na CSP só com motivo.
- Rota nova pública → `src/lib/auth/rotas.ts`; arquivo estático novo → extensão no `matcher` do `src/proxy.ts`.

## 5. Produção limpa e LGPD (M6/M8)

- Sem `console.log` com e-mail, nome, placa, km, localização ou erro do banco. Log de servidor: só código/digest.
- Erro para o usuário: mensagem genérica em português (ver `ERRO_GENERICO`); nunca `error.message` do Supabase. Login/cadastro/esqueci a senha não revelam se o e-mail existe.
- Geolocalização: só ao toque do usuário; `/api/localizacao` recebe lat/lon, consulta o Nominatim no servidor (com `NOMINATIM_USER_AGENT`, rate limit 1 req/s por usuário) e devolve só `cidade`/`uf`. Coordenadas nunca gravadas, logadas nem enviadas ao cliente de volta.
- Fotos: converter para WebP no navegador removendo EXIF (GPS) antes do upload.
- Dado pessoal novo → atualizar `docs/privacidade.md`, a exportação de dados e a exclusão de conta.

## 6. Acessibilidade (toda tela nova)

- Cor nunca é a única pista: status com `StatusTag`/`IconeTom` (ícone + texto); avisos com `Aviso`.
- Botões via `Button`/`estiloBotao` e campos via `Input`/`Select` (respeitam `--alvo-min`); nada de alvo menor que 44 px.
- Medidas em rem (o Ajuste de texto escala tudo); sem `px` fixo em fonte.
- Formulário longo: ação principal dentro de `BarraAcao` (perto do polegar).
- Toda página com `<main id="conteudo">`; todo campo com rótulo visível; ícone sozinho precisa de `aria-label`.
- Preferências de acessibilidade ficam só no aparelho (`src/lib/acessibilidade`), nunca no servidor.
- Antes de abrir PR: axe (wcag2a/aa, wcag21aa, wcag22aa) sem violações, claro e escuro, com e sem Ajustes.

## Antes de concluir

`npm run check` + `npm run build` verdes, `git grep -nE "sb_secret|service_role|console\.log"` vazio em `src/`.
