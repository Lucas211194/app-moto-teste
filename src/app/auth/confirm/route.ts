import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { ROTA_LOGIN, ROTA_NOVA_SENHA, destinoSeguro } from "@/lib/auth/rotas";
import { registrarAceitePendente } from "@/lib/auth/sessao";
import { createClient } from "@/lib/supabase/server";

const TIPOS: EmailOtpType[] = [
  "signup",
  "email",
  "recovery",
  "email_change",
  "invite",
  "magiclink",
];

/**
 * Links dos e-mails no formato token_hash (veja docs/supabase.md, "Modelos de e-mail").
 * Diferente do /auth/callback, funciona mesmo quando a pessoa abre o e-mail
 * em outro aparelho ou navegador.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type") as EmailOtpType | null;

  if (tokenHash && tipo && TIPOS.includes(tipo)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type: tipo, token_hash: tokenHash });
    if (!error) {
      await registrarAceitePendente();
      const padrao = tipo === "recovery" ? ROTA_NOVA_SENHA : "/";
      return NextResponse.redirect(
        new URL(destinoSeguro(searchParams.get("next"), padrao), origin),
      );
    }
  }

  return NextResponse.redirect(new URL(`${ROTA_LOGIN}?aviso=link`, origin));
}
