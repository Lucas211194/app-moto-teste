"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { COOKIE_VEICULO } from "./dados";

const escolhaSchema = z.strictObject({ veiculoId: z.uuid() });

/** Troca o veículo atual. Só aceita um veículo do próprio usuário (RLS). */
export async function escolherVeiculo(entrada: unknown): Promise<{ ok: boolean }> {
  const r = escolhaSchema.safeParse(entrada);
  if (!r.success) return { ok: false };

  const supabase = await createClient();
  const { data } = await supabase
    .from("veiculos")
    .select("id")
    .eq("id", r.data.veiculoId)
    .maybeSingle();
  if (!data) return { ok: false };

  (await cookies()).set(COOKIE_VEICULO, data.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return { ok: true };
}
