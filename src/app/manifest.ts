import type { MetadataRoute } from "next";

/** Permite instalar o Rodagem na tela inicial do celular, como um app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rodagem",
    short_name: "Rodagem",
    description: "Abastecimentos, manutenção e revisões dos seus veículos num lugar só.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f1ec",
    theme_color: "#2e3236",
    orientation: "portrait",
    categories: ["utilities", "productivity"],
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icones/icone-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
