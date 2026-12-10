import Link from "next/link";
import { Fragment } from "react";

/**
 * Converte o Markdown simples de docs/ (títulos, parágrafos, listas, tabelas,
 * citações, **negrito** e [links](...)) em HTML. Só para textos nossos e
 * confiáveis: não é um parser completo de Markdown.
 */
export function MarkdownSimples({
  texto,
  links = {},
}: {
  texto: string;
  links?: Record<string, string>;
}) {
  const blocos = texto.replace(/\r\n/g, "\n").split(/\n{2,}/);

  return (
    <div className="grid gap-4 text-body leading-relaxed">
      {blocos.map((bloco, i) => {
        const linhas = bloco.split("\n").filter((l) => l.trim() !== "");
        if (linhas.length === 0) return null;
        const primeira = linhas[0];

        const titulo = /^(#{1,3})\s+(.*)$/.exec(primeira);
        if (titulo && linhas.length === 1) {
          const nivel = titulo[1].length;
          const conteudo = <Inline texto={titulo[2]} links={links} />;
          if (nivel === 1)
            return (
              <h1 key={i} className="text-display font-semibold tracking-tight">
                {conteudo}
              </h1>
            );
          if (nivel === 2)
            return (
              <h2 key={i} className="mt-4 text-title font-semibold">
                {conteudo}
              </h2>
            );
          return (
            <h3 key={i} className="mt-2 font-semibold">
              {conteudo}
            </h3>
          );
        }

        if (linhas.every((l) => l.startsWith(">"))) {
          return (
            <blockquote
              key={i}
              className="rounded-control bg-warning-soft px-4 py-3 text-caption text-ink"
            >
              <Inline texto={linhas.map((l) => l.replace(/^>\s?/, "")).join(" ")} links={links} />
            </blockquote>
          );
        }

        if (linhas.every((l) => /^\s*[-*]\s+/.test(l))) {
          return (
            <ul key={i} className="grid list-disc gap-1.5 pl-5">
              {linhas.map((l, j) => (
                <li key={j}>
                  <Inline texto={l.replace(/^\s*[-*]\s+/, "")} links={links} />
                </li>
              ))}
            </ul>
          );
        }

        if (linhas.every((l) => l.trim().startsWith("|"))) {
          const celulas = (l: string) =>
            l
              .trim()
              .replace(/^\||\|$/g, "")
              .split("|")
              .map((c) => c.trim());
          const [cabecalho, , ...corpo] = linhas;
          return (
            <div key={i} className="overflow-x-auto rounded-card border border-line">
              <table className="w-full text-left text-caption">
                <thead className="bg-surface-2">
                  <tr>
                    {celulas(cabecalho).map((c, j) => (
                      <th key={j} className="px-3 py-2 font-semibold">
                        <Inline texto={c} links={links} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {corpo.map((l, j) => (
                    <tr key={j} className="border-t border-line align-top">
                      {celulas(l).map((c, k) => (
                        <td key={k} className="px-3 py-2">
                          <Inline texto={c} links={links} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <p key={i}>
            <Inline texto={linhas.join(" ")} links={links} />
          </p>
        );
      })}
    </div>
  );
}

/** Negrito e links dentro de uma linha. */
function Inline({ texto, links }: { texto: string; links: Record<string, string> }) {
  const partes = texto.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {partes.map((parte, i) => {
        const negrito = /^\*\*([^*]+)\*\*$/.exec(parte);
        if (negrito) return <strong key={i}>{negrito[1]}</strong>;

        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(parte);
        if (link) {
          const destino = links[link[2]] ?? link[2];
          if (destino.startsWith("/")) {
            return (
              <Link
                key={i}
                href={destino}
                className="font-medium text-accent underline underline-offset-2"
              >
                {link[1]}
              </Link>
            );
          }
          if (/^https?:\/\//.test(destino)) {
            return (
              <a
                key={i}
                href={destino}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-accent underline underline-offset-2"
              >
                {link[1]}
              </a>
            );
          }
          return <Fragment key={i}>{link[1]}</Fragment>;
        }

        return <Fragment key={i}>{parte}</Fragment>;
      })}
    </>
  );
}
