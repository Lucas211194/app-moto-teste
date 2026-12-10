import { NextResponse, type NextRequest } from "next/server";
import { ROTA_LOGIN, destinoSeguro } from "@/lib/auth/rotas";
import { registrarAceitePendente } from "@/lib/auth/sessao";
import { createClient } from "@/lib/supabase/server";

/**
 * Volta do Google, do link de confirmação e do link de nova senha (fluxo PKCE).
 * Troca o código de uso único por uma sessão e segue para a página pedida.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const destino = destinoSeguro(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await registrarAceitePendente();
      return NextResponse.redirect(new URL(destino, origin));
    }
  }

  // Link vencido, já usado ou aberto em outro navegador.
  return NextResponse.redirect(new URL(`${ROTA_LOGIN}?aviso=link`, origin));
}
