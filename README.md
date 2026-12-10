# Rodagem (app-moto-teste)

Controle de abastecimentos, manutenção e revisões dos seus veículos (moto, carro e outros). Mobile-first, gratuito e sem anúncios.

> O README completo (passo a passo do Supabase, Google OAuth e deploy) entra no último commit da primeira versão.

## O que o app faz

| Área                    | Funções                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Conta**               | Cadastro e login com e-mail e senha ou com Google · "Esqueci minha senha" · sair · exportar meus dados · excluir minha conta    |
| **Perfil**              | Nome e cidade/UF. A localização do aparelho é usada **só** para descobrir a cidade; as coordenadas nunca são gravadas           |
| **Veículos**            | Cadastrar a moto (nome, placa opcional, foto opcional) · o km atual é calculado pelo banco a partir das leituras do hodômetro   |
| **Abastecimentos**      | Data, km, litros, valor, tanque cheio, posto · preço por litro e consumo (km/l) calculados entre tanques cheios                 |
| **Plano de manutenção** | Itens com intervalo por km e/ou por meses (óleo, corrente, revisões a cada 5.000 km...) · plano padrão já preenchido e editável |
| **Manutenções**         | Registrar o que foi feito, km, valor e oficina, ligando aos itens do plano                                                      |
| **Painel**              | Próximas revisões e trocas (em dia / perto / vencida) e resumo de gastos                                                        |
| **Histórico**           | Filtro por período, com total gasto, km rodados e consumo médio                                                                 |

Toda a lógica de cálculo fica em `src/lib/calculos` e tem testes.

## Plano de commits

O que cada commit precisa entregar está em [docs/roadmap.md](docs/roadmap.md).

| #   | Commit                                                     | Situação |
| --- | ---------------------------------------------------------- | -------- |
| 1   | Projeto base (Next.js 16, TypeScript, ferramentas)         | ✅       |
| 2   | Sistema de design e componentes de UI                      | ✅       |
| 3   | Schema do banco com RLS, tipos e regras de cálculo         | ✅       |
| —   | Fundação: segurança, privacidade, CI e documentação        | ✅       |
| 4   | Autenticação: login, cadastro, esqueci a senha, Google     | 🔍 PR    |
| 5   | Primeiro acesso: perfil, cidade e cadastro da moto         | ⏳       |
| 6   | Abastecimentos e consumo                                   | ⏳       |
| 7   | Plano de manutenção e registro de manutenções              | ⏳       |
| 8   | Painel com próximas revisões e alertas                     | ⏳       |
| 9   | Histórico por período                                      | ⏳       |
| 10  | Fotos dos veículos                                         | ⏳       |
| 11  | Minha conta: exportar dados, excluir conta, páginas legais | ⏳       |
| 12  | Deploy, backups e README final                             | ⏳       |

## Rodando localmente

Requisitos: Node.js 20.9 ou mais recente (recomendado 22, veja `.nvmrc`).

```bash
npm install
cp .env.example .env.local   # preencha as variáveis
npm run dev                  # http://localhost:3000
```

Banco: aplique os arquivos de `supabase/migrations/` em ordem (SQL Editor do Supabase ou `supabase db push`).

Passo a passo completo (Zorin OS/Ubuntu, celular na mesma rede): [docs/testar-no-notebook.md](docs/testar-no-notebook.md).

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

O GitHub Actions roda `check`, `build` e `npm audit` em todo push e pull request, e o Dependabot abre PRs de atualização toda semana.

## Segurança e privacidade

- [SECURITY.md](SECURITY.md): como o app se protege e como reportar uma falha
- [docs/requisitos.md](docs/requisitos.md): os 40 requisitos de segurança e conformidade, um a um, com a situação de cada
- [docs/supabase.md](docs/supabase.md): configurações que precisam ser feitas no painel do Supabase
- [docs/privacidade.md](docs/privacidade.md): política de privacidade (rascunho)
- [docs/termos-de-uso.md](docs/termos-de-uso.md): termos de uso (rascunho)

## Uso de IA

O código deste projeto foi escrito com ajuda de assistentes de IA e revisado pelo autor. O app em si não usa IA: nenhum dado do usuário é enviado a serviços de IA.

## Licença

Ainda não definida. Enquanto não houver um arquivo `LICENSE`, todos os direitos são reservados ao autor.
