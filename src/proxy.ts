import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { ROTA_INICIAL, ROTA_LOGIN, rotaPublica, rotaSoParaVisitantes } from "@/lib/auth/rotas";
import { supabaseEnv } from "@/lib/supabase/env";

/**
 * Roda antes de cada página:
 * 1. renova a sessão do Supabase (o token expira e é trocado pelo cookie de refresh);
 * 2. manda quem não entrou para o login e quem já entrou para fora das telas de login.
 *
 * Esta é só a primeira barreira. Os dados continuam protegidos pelo RLS no banco,
 * e cada página confere o usuário de novo no servidor (src/lib/auth/sessao.ts).
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [nome, valor] of Object.entries(headers ?? {})) {
          response.headers.set(nome, valor);
        }
      },
    },
  });

  // Não coloque código entre createServerClient e getClaims: getClaims valida
  // o token e é ele que dispara a renovação da sessão.
  const { data } = await supabase.auth.getClaims();
  const logado = Boolean(data?.claims?.sub);
  const { pathname, search } = request.nextUrl;

  const redirecionar = (destino: URL) => {
    const resposta = NextResponse.redirect(destino);
    // Mantém os cookies renovados no redirecionamento.
    for (const cookie of response.cookies.getAll()) resposta.cookies.set(cookie);
    return resposta;
  };

  if (!logado && !rotaPublica(pathname)) {
    const destino = new URL(ROTA_LOGIN, request.url);
    if (pathname !== ROTA_INICIAL) destino.searchParams.set("next", pathname + search);
    return redirecionar(destino);
  }

  if (logado && rotaSoParaVisitantes(pathname)) {
    return redirecionar(new URL(ROTA_INICIAL, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    // Tudo, menos arquivos estáticos, imagens e ícones.
    "/((?!_next/static|_next/image|favicon.ico|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|webmanifest)$).*)",
  ],
};
