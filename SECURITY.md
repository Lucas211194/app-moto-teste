# Segurança

## Como reportar uma falha

Encontrou uma vulnerabilidade? **Não abra uma issue pública.** Use o botão
"Report a vulnerability" na aba **Security** deste repositório (reporte privado do GitHub).
A resposta inicial vem em até 7 dias, e a correção é priorizada conforme a gravidade.

## Como o app se protege

| Tema               | Como é feito                                                                                                                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Autenticação       | Supabase Auth (e-mail e senha ou Google). Senhas nunca passam pelo nosso código nem ficam no nosso banco; o Supabase guarda só o hash (bcrypt). Sessão em cookies `HttpOnly`, renovada no servidor                |
| Controle de acesso | Row Level Security em **todas** as tabelas e no bucket de fotos: cada pessoa só lê e altera as próprias linhas. RLS ligado automaticamente em tabelas novas                                                       |
| Chaves             | No navegador só existe a chave **publicável**. A chave secreta (ou `service_role`) nunca vai para o repositório, para variáveis `NEXT_PUBLIC_` ou para o front-end                                                |
| HTTPS              | Obrigatório em produção, com HSTS (`Strict-Transport-Security`)                                                                                                                                                   |
| SQL injection      | Nenhum SQL montado com texto do usuário: o acesso é pela API do Supabase (consultas parametrizadas). Funções do banco usam `search_path = ''`                                                                     |
| XSS / CSRF         | React escapa tudo por padrão; `dangerouslySetInnerHTML` é proibido. Content Security Policy restritiva, `frame-ancestors 'none'`. Cookies de sessão `SameSite=Lax` e Server Actions do Next.js verificam a origem |
| Validação          | Todos os formulários são validados no servidor com Zod, além das `check constraints` do banco                                                                                                                     |
| Rate limiting      | Limites do Supabase Auth para login, cadastro e e-mails; limite próprio na rota `/api/localizacao`                                                                                                                |
| Uploads            | Bucket privado, só JPEG/PNG/WebP, até 5 MB, cada pessoa só acessa a própria pasta                                                                                                                                 |
| Dependências       | `npm audit` no CI e Dependabot semanal                                                                                                                                                                            |
| Revisão            | Toda mudança passa por lint, tipos, testes e build no CI antes de ir para a `main`                                                                                                                                |
| Logs               | Nada de senhas, tokens, e-mails ou dados de abastecimento nos logs (`console.log` com dados pessoais é proibido)                                                                                                  |
| Privilégios        | Só o dono do projeto tem acesso ao painel do Supabase e da hospedagem, com verificação em duas etapas ligada                                                                                                      |

## Resposta a incidentes

1. **Conter**: trocar as chaves do Supabase (Settings → API Keys), encerrar sessões e, se preciso, tirar o app do ar.
2. **Avaliar**: o que vazou, de quem, desde quando (logs do Supabase e da hospedagem).
3. **Corrigir** a causa e registrar o que aconteceu.
4. **Comunicar**: se houver risco ou dano relevante aos usuários, avisar os afetados e a ANPD em até 3 dias úteis (Resolução CD/ANPD nº 15/2024).

## Checklist antes de cada release

- [ ] `npm run check` e `npm run build` passando
- [ ] `npm audit` sem vulnerabilidades altas ou críticas
- [ ] Nova tabela? Tem `user_id`, RLS ligado e política de dono
- [ ] Nenhuma chave ou `.env` no diff
- [ ] Nenhum dado pessoal novo sem estar descrito em `docs/privacidade.md`
