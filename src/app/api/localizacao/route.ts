import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { Limitador } from "@/lib/localizacao/limitador";
import { cidadeDasCoordenadas } from "@/lib/localizacao/nominatim";
import { createClient } from "@/lib/supabase/server";

/**
 * POST { lat, lon } → { cidade, uf }
 *
 * Privacidade: as coordenadas só existem durante esta requisição. Não são
 * gravadas, não aparecem em log e não voltam na resposta. O cliente recebe
 * só cidade e UF e decide se salva (Server Action salvarPerfil).
 */
const corpo = z.strictObject({
  lat: z.number().finite().min(-90).max(90),
  lon: z.number().finite().min(-180).max(180),
});

// Por usuário: uma consulta a cada 3 segundos (o botão só é tocado de vez em quando).
const porUsuario = new Limitador(3000);

const SEM_CACHE = { "Cache-Control": "no-store" };

function erro(status: number, mensagem: string) {
  return NextResponse.json({ erro: mensagem }, { status, headers: SEM_CACHE });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return erro(401, "Entre na sua conta para continuar.");

  if (!porUsuario.permitir(data.user.id)) {
    return erro(429, "Espere alguns segundos e tente de novo.");
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return erro(400, "Pedido inválido.");
  }
  const r = corpo.safeParse(json);
  if (!r.success) return erro(400, "Pedido inválido.");

  try {
    const local = await cidadeDasCoordenadas(r.data.lat, r.data.lon);
    if (!local)
      return erro(422, "Não achamos uma cidade do Brasil nesse ponto. Digite a cidade abaixo.");
    return NextResponse.json(local, { headers: SEM_CACHE });
  } catch {
    return erro(503, "Não foi possível descobrir a cidade agora. Digite a cidade abaixo.");
  }
}
