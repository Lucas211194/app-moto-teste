/**
 * Variáveis públicas do Supabase. Ficam no .env.local (veja .env.example).
 * A chave é a PUBLICÁVEL (sb_publishable_...): pode ir para o navegador porque
 * toda tabela tem RLS. A chave secreta nunca entra no código do app.
 */
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Faltam NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY no .env.local",
    );
  }
  return { url, key };
}
