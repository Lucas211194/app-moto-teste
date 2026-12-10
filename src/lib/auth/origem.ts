import "server-only";
import { headers } from "next/headers";

/**
 * Endereço do app para montar os links dos e-mails (confirmação, nova senha).
 * Usa NEXT_PUBLIC_SITE_URL quando definida (obrigatório em produção); no
 * desenvolvimento, cai para o endereço da própria requisição.
 * O link final ainda precisa estar em "Redirect URLs" no painel do Supabase.
 */
export async function origemDoSite(): Promise<string> {
  const definida = process.env.NEXT_PUBLIC_SITE_URL;
  if (definida) return definida.replace(/\/+$/, "");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}`;
}
