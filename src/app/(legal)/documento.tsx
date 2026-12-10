import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { MarkdownSimples } from "@/components/markdown-simples";

const LINKS = { "privacidade.md": "/privacidade", "termos-de-uso.md": "/termos" };

/**
 * Mostra um texto de docs/ como página. Assim o texto aceito no cadastro é
 * exatamente o mesmo que está versionado no repositório.
 */
export async function Documento({ arquivo }: { arquivo: "termos-de-uso.md" | "privacidade.md" }) {
  "use cache";
  const texto = await readFile(path.join(process.cwd(), "docs", arquivo), "utf8");
  return (
    <main id="conteudo" className="mx-auto max-w-2xl px-5 py-10">
      <Link href="/" className="text-caption font-medium text-accent">
        ← Voltar
      </Link>
      <article className="mt-6">
        <MarkdownSimples texto={texto} links={LINKS} />
      </article>
    </main>
  );
}
