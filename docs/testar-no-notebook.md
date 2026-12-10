# Testar o Rodagem no notebook (Zorin OS)

Passo a passo para rodar o app no seu computador e abrir no celular pela mesma rede Wi-Fi.

## 1. Antes de tudo: banco de dados (uma vez só)

No Supabase → **SQL Editor**, rode **todos** os arquivos de `supabase/migrations/`,
**nesta ordem** (cole o conteúdo de cada um e clique em Run):

1. `20261210120000_schema_inicial.sql`
2. `20261210125000_permissoes_api.sql`
3. `20261210130000_direitos_do_titular.sql`
4. `20261210150000_fk_mesmo_dono.sql`
5. `20261210160000_tipo_veiculo_perfil.sql`
6. `20261210170000_capacidade_tanque.sql`

Cada um deve terminar com "Success. No rows returned". Para conferir se já rodaram,
veja em **Table Editor** se existem as tabelas `veiculos` e `abastecimentos`.

No Supabase → **Authentication → URL Configuration → Redirect URLs**, confira se existe
`http://localhost:3000/**` (para o login com Google e os links de e-mail funcionarem).

## 2. Instalar as ferramentas (uma vez só)

No Terminal:

```bash
sudo apt update && sudo apt install -y git curl
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# feche e abra o Terminal de novo, depois:
nvm install 22
```

## 3. Baixar o projeto e configurar

```bash
git clone https://github.com/Lucas211194/app-moto-teste.git
cd app-moto-teste
npm install
cp .env.example .env.local
```

Abra o `.env.local` num editor de texto e preencha com os dados do Supabase
(Project Settings → API Keys). Use **só** a chave `sb_publishable_...`; nunca a secreta.

## 4. Rodar

```bash
npm run dev
```

Abra **http://localhost:3000** no navegador do notebook.

Para ver a **abertura animada** de novo: feche a aba e abra outra (ela roda uma vez por sessão).

## 5. Abrir no celular (mesma rede Wi-Fi)

```bash
hostname -I     # mostra o IP do notebook, ex.: 192.168.0.15
npm run dev -- -H 0.0.0.0
```

No celular, abra `http://192.168.0.15:3000` (com o seu IP).

Pelo IP dá para ver telas, barra e abertura, mas o login com Google e o modo offline
(instalar como app) só funcionam em `localhost` ou num endereço com HTTPS. Para testar
isso no celular, o próximo passo é publicar o app (ex.: Vercel, grátis).

## 6. Atualizar depois

```bash
git pull
npm install
npm run dev
```
