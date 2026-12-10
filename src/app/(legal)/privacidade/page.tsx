import type { Metadata } from "next";
import { Documento } from "../documento";

export const metadata: Metadata = { title: "Política de Privacidade" };

export default function PrivacidadePage() {
  return <Documento arquivo="privacidade.md" />;
}
