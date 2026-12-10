# Roadmap — o que cada commit precisa entregar

Marque os itens conforme forem ficando prontos. Os números entre parênteses
são os requisitos de [requisitos.md](requisitos.md).

## Commit 4 — Autenticação: login, cadastro, esqueci a senha e Google (1, 2, 7, 8, 15, 36)

Antes de codar (painel do Supabase — [supabase.md](supabase.md)):

- [x] Aplicar as migrações em ordem (6, banco minha-moto)
- [ ] Site URL e Redirect URLs
- [ ] Confirmação de e-mail ligada, senha mínima de 8 com letras e números
- [x] SMTP próprio (sem isso o e-mail só chega para membros do projeto)
- [x] Provedor Google com Client ID/Secret e callback `https://tpgkhjgnnyehumgyszbt.supabase.co/auth/v1/callback`

Código:

- [x] Clientes do Supabase com `@supabase/ssr` (navegador e servidor), lendo `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- [x] Renovação da sessão e proteção de rotas (conferir no guia de autenticação do Next 16, em `node_modules/next/dist/docs`, se o arquivo é `proxy.ts`)
- [x] Tela de **login** (e-mail/senha + botão Google)
- [x] Tela de **cadastro** com caixa obrigatória "Li e aceito os Termos de Uso e a Política de Privacidade"; gravar `termos_aceitos_em` e `termos_versao`
- [x] Primeiro acesso com Google pede o mesmo aceite antes de entrar
- [x] **Esqueci minha senha** + tela de nova senha
- [x] Rota `/auth/callback` (troca do código por sessão)
- [x] Sair
- [x] Validação com Zod no servidor; mensagens de erro que não revelam se o e-mail existe
- [x] Teste de RLS: usuário A não lê nem altera dados do usuário B (`supabase/tests/isolamento.sql`, roda no CI)

## Commit 5 — Primeiro acesso: perfil, cidade e cadastro do veículo (8, 13, 15)

- [x] Fluxo de boas-vindas depois do primeiro login
- [x] Nome do perfil (pré-preenchido pelo Google, editável)
- [x] Botão "Detectar minha cidade": só pede permissão ao tocar; a rota `/api/localizacao` consulta o Nominatim com `NOMINATIM_USER_AGENT` e devolve só cidade/UF. **Coordenadas nunca gravadas nem logadas**
- [x] Rate limit na `/api/localizacao` (por usuário; o Nominatim permite no máximo 1 requisição por segundo)
- [x] Alternativa manual: digitar cidade e UF
- [x] Cadastro do veículo (moto, carro ou outro): nome, placa opcional (formato antigo e Mercosul), km inicial
- [x] Criar o plano de manutenção padrão (`src/lib/plano-padrao.ts`) conforme o tipo do veículo

## Melhorias v1 — multi-veículo, abastecimento inteligente, PWA e relatório (PR #18)

- [x] `/ui-kit` responde 404 fora do `npm run dev`
- [x] Veículo com `tipo` (moto, carro, outro) e `capacidade_tanque` opcional (migrações `20261210160000` e `20261210170000`)
- [x] Planos padrão distintos: moto (corrente, pneus, freios…) e carro (rodízio, alinhamento e balanceamento, correia…)
- [x] Autonomia restante estimada (`src/lib/calculos/autonomia.ts`): capacidade, km desde o último tanque cheio e média
- [x] Seletor de veículo no cabeçalho (cookie httpOnly; a troca confere o dono no banco)
- [x] Abastecimento: preencha dois entre litros, valor total e preço por litro e o terceiro é calculado; postos recentes como sugestão
- [x] PWA instalável: manifest com tema `#2E3236`, ícones normais e maskable, service worker leve, página `/offline`
- [x] Sem sinal no posto: abastecimento vai para a fila no IndexedDB e é enviado sozinho quando a conexão volta (sem duplicar)
- [x] Relatório de manutenção (`/relatorio`) pronto para "Salvar como PDF", para mostrar na revenda
- [ ] Cadastrar mais veículos depois do primeiro (tela "Meus veículos")
- [ ] Editar capacidade do tanque e dados do veículo

## Próximas fases (tudo gratuito; OCR da nota fica de fora)

### Fase A — Acessibilidade (PR #19)

- [x] Tela **Ajustes**: texto maior, alto contraste, cores para daltonismo, botões maiores, modo uma mão (direita/esquerda), menos animação, confirmar antes de excluir
- [x] Preferências guardadas só no aparelho (não vão para o servidor)
- [x] Status nunca só por cor: ícone + texto (em dia / perto / vencido, autonomia)
- [x] Alvos de toque de no mínimo 48 px no modo "botões maiores"; ações principais ao alcance do polegar
- [x] Link "pular para o conteúdo", foco visível, rótulos em todos os campos; verificação automática com axe

### Fase B — Manutenção detalhada

- [x] Registrar manutenção: data, km, oficina, itens do plano feitos, outros serviços e valor total (valor por item fica para depois)
- [ ] Anexar foto da nota fiscal (bucket privado, sem EXIF), só para guardar
- [ ] Histórico com editar e excluir; relatório de revenda com os itens

### Fase C — Custos do veículo

- [ ] Outras despesas: seguro, IPVA, licenciamento, pedágio, lavagem, estacionamento, outros
- [ ] Custo real por km (combustível + manutenção + despesas)
- [ ] IPVA estimado: valor FIPE (API gratuita) × alíquota do estado, com aviso de estimativa e link oficial
- [ ] Calendário de IPVA e licenciamento pelo estado de registro e final da placa; aviso no mês de vencimento
- [ ] Exportar tudo em CSV (planilha)

### Fase D — Planejador de viagem

- [x] Origem, até 4 paradas e destino (lugares pelo Nominatim, distância pelo OSRM; sem chave). Km à mão se o serviço falhar
- [x] Distância, litros e tanques na ida e na volta, pela média real e capacidade do tanque
- [x] Onde abastecer (reserva de 15%) e custo estimado pelo último preço pago

### Fase E — Lembretes no celular

- [ ] Notificações (Web Push) de revisão, IPVA e licenciamento, com opção de desligar
- [ ] Envio agendado gratuito (Supabase Cron + Edge Function)

## Commit 6 — Abastecimentos e consumo

- [x] Formulário: data, km, litros, valor total, tanque cheio, posto (PR #18)
- [x] Preço por litro calculado pelo banco (coluna `preco_litro`)
- [x] Consumo (km/l) entre tanques cheios com `src/lib/calculos/consumo.ts`
- [ ] Lista com editar e excluir (excluir já remove a leitura do hodômetro no banco)
- [x] Avisar se o km for menor que a última leitura
- [x] Validação com Zod no servidor

## Commit 7 — Plano de manutenção e registro de manutenções

- [ ] Tela do plano: itens com intervalo por km e/ou meses, marco fixo, última vez feito antes do app
- [ ] Adicionar, editar, reordenar e remover itens
- [x] Registrar manutenção: data, km, descrição, valor, oficina e itens do plano feitos
- [ ] Histórico de manutenções com editar e excluir
- [x] Validação com Zod no servidor

## Commit 8 — Painel com próximas revisões e alertas

- [ ] Km atual e data da última atualização
- [x] Próximos itens com status em dia / perto / vencido (`src/lib/calculos/revisao.ts`)
- [ ] Resumo: gasto do mês, consumo médio, último abastecimento
- [ ] Atalhos para registrar abastecimento, manutenção e leitura do hodômetro
- [ ] Aviso de que os alertas são estimativas e não substituem o manual do fabricante

## Commit 9 — Histórico por período

- [ ] Filtros: mês, últimos 3/6/12 meses, ano, período personalizado
- [ ] Totais: combustível, manutenção, km rodados (`hodometro-periodo`), consumo médio
- [ ] Lista unificada de abastecimentos e manutenções no período
- [ ] Datas tratadas como `AAAA-MM-DD` (sem erro de fuso)

## Commit 10 — Fotos dos veículos

- [ ] Upload para o bucket privado `fotos-veiculos` em `<user_id>/<veiculo_id>.webp`
- [ ] Redimensionar e converter para WebP no navegador antes de enviar, removendo os metadados EXIF (que podem conter a localização)
- [ ] Exibir com URL assinada de curta duração
- [ ] Trocar e remover foto (apagando o arquivo antigo)

## Commit 11 — Minha conta: exportar dados, excluir conta e páginas legais (11, 17, 18, 21, 26)

- [ ] Preencher os colchetes de `privacidade.md` e `termos-de-uso.md` (nome, e-mail de contato, região, hospedagem)
- [ ] Páginas `/privacidade` e `/termos`, com link no rodapé e no cadastro
- [ ] **Exportar meus dados**: baixar um JSON com perfil, motos, leituras, abastecimentos, plano e manutenções
- [ ] **Excluir minha conta**: confirmar digitando "EXCLUIR" → apagar a pasta `<user_id>/` do bucket → chamar `excluir_minha_conta()` → sair
- [ ] Editar nome e cidade; trocar senha; trocar e-mail

## Commit 12 — Deploy, backups e README final (4, 29, 31, 33, 38)

- [ ] Deploy (Vercel ou Netlify) com as variáveis de ambiente; atualizar Site URL e Redirect URLs no Supabase e no Google
- [ ] Conferir os cabeçalhos de segurança em produção (securityheaders.com)
- [ ] Backup semanal: GitHub Actions + `pg_dump`, arquivo criptografado, string de conexão num GitHub Secret
- [ ] Ligar no GitHub: Dependabot alerts, secret scanning, push protection e Private vulnerability reporting
- [ ] Proteger a branch `main` exigindo o CI verde
- [ ] Verificação em duas etapas no GitHub, no Supabase e na hospedagem
- [ ] Rodar o Security Advisor do Supabase e zerar os avisos
- [ ] Escolher a licença do código (`LICENSE`)
- [ ] README completo: Supabase, Google OAuth e deploy
- [ ] Nome definitivo do app e do repositório (app: **Rodagem**; falta renomear o repositório)
