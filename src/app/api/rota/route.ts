import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { Limitador } from "@/lib/localizacao/limitador";
import { createClient } from "@/lib/supabase/server";
import { calcularRota, LugarNaoEncontrado } from "@/lib/viagem/rota";

/**
 * POST { locais: ["Araras", "Ribeirão Preto", ...] } → { rotulos, trechos: [{ km, minutos }] }
 *
 * De 2 a 6 lugares (saída, até 4 paradas, destino). Os textos vão para o
 * OpenStreetMap (Nominatim e OSRM) só para achar a rota; não são gravados,
 * não aparecem em log e as coordenadas não voltam para o aparelho.
 */
const corpo = z.strictObject({
  locais: z.array(z.string().trim().min(2).max(120)).min(2).max(6),
});

// Por usuário: uma rota a cada 8 segundos (cada uma faz até 6 buscas, 1 por segundo).
const porUsuario = new Limitador(8000);
const SEM_CACHE = { "Cache-Control": "no-store" };

function erro(status: number, mensagem: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ erro: mensagem, ...extra }, { status, headers: SEM_CACHE });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return erro(401, "Entre na sua conta para continuar.");

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return erro(400, "Pedido inválido.");
  }
  const r = corpo.safeParse(json);
  if (!r.success) return erro(400, "Preencha a saída e o destino (de 2 a 120 letras cada).");

  if (!porUsuario.permitir(data.user.id)) {
    return erro(429, "Espere alguns segundos e calcule de novo.");
  }

  try {
    const rota = await calcularRota(r.data.locais);
    if (!rota)
      return erro(503, "Não achamos um caminho de carro entre esses lugares. Digite os km à mão.");
    return NextResponse.json(rota, { headers: SEM_CACHE });
  } catch (e) {
    if (e instanceof LugarNaoEncontrado) {
      return erro(
        422,
        `Não achamos "${r.data.locais[e.indice]}". Tente com a cidade e o estado, ex.: "Campinas SP".`,
        {
          indice: e.indice,
        },
      );
    }
    return erro(
      503,
      "O serviço de rotas não respondeu agora. Tente de novo ou digite os km à mão.",
    );
  }
}
