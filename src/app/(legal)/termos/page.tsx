import type { Metadata } from "next";
import { Documento } from "../documento";

export const metadata: Metadata = { title: "Termos de Uso" };

export default function TermosPage() {
  return <Documento arquivo="termos-de-uso.md" />;
}
