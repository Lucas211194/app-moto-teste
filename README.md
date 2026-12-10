# Minha Moto (app-moto-teste)

Controle de abastecimentos, manutenção e revisões da moto. Mobile-first.

> Nome provisório. O README completo (configuração do Supabase, Google OAuth e deploy) entra no último commit da primeira versão.

## Rodando localmente

Requisitos: Node.js 20.9 ou mais recente (recomendado 22, veja `.nvmrc`).

```bash
npm install
cp .env.example .env.local   # preencha as variáveis
npm run dev                  # http://localhost:3000
```

## Scripts

| Comando             | O que faz                                          |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento                        |
| `npm run build`     | Build de produção                                  |
| `npm run lint`      | ESLint                                             |
| `npm run typecheck` | Checagem de tipos (TypeScript strict)              |
| `npm run test`      | Testes (Vitest)                                    |
| `npm run format`    | Formata o código (Prettier)                        |
| `npm run check`     | Lint + tipos + testes (rodar antes de cada commit) |
