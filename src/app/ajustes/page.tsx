import type { Metadata } from "next";
import { PainelAjustes } from "@/components/ajustes/painel-ajustes";
import { NavInferior } from "@/components/app/nav-inferior";

export const metadata: Metadata = { title: "Ajustes" };

/** Pública: quem precisa de letra maior pode ajustar antes mesmo de entrar. */
export default function AjustesPage() {
  return (
    <div className="mx-auto min-h-dvh max-w-md px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-nav">
      <main id="conteudo">
        <PainelAjustes />
      </main>
      <NavInferior />
    </div>
  );
}
