/* Rodagem — service worker leve.
 * - Arquivos estáticos (JS/CSS do Next, ícones, imagens): cache primeiro.
 * - Páginas: rede primeiro. Só /abastecer e /offline ficam guardadas, para
 *   registrar abastecimento sem sinal no posto. Nada de /api, /auth ou POST.
 * Ao sair da conta, o app apaga estes caches.
 */
const VERSAO = "v1";
const ESTATICOS = `rodagem-estaticos-${VERSAO}`;
const PAGINAS = `rodagem-paginas-${VERSAO}`;
const PAGINAS_OFFLINE = ["/abastecer", "/offline"];
const PRECACHE = ["/offline", "/icones/icone-192.png", "/imagens/logo-simbolo.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGINAS)
      .then((c) => c.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nomes) =>
        Promise.all(
          nomes
            .filter((n) => n.startsWith("rodagem-") && !n.endsWith(VERSAO))
            .map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function estatico(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icones/") ||
    url.pathname.startsWith("/imagens/")
  );
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) return;

  if (estatico(url)) {
    event.respondWith(
      caches.match(req).then(
        (salvo) =>
          salvo ||
          fetch(req).then((resp) => {
            if (resp.ok) {
              const copia = resp.clone();
              caches.open(ESTATICOS).then((c) => c.put(req, copia));
            }
            return resp;
          }),
      ),
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((resp) => {
          if (resp.ok && !resp.redirected && PAGINAS_OFFLINE.includes(url.pathname)) {
            const copia = resp.clone();
            caches.open(PAGINAS).then((c) => c.put(url.pathname, copia));
          }
          return resp;
        })
        .catch(
          async () =>
            (await caches.match(url.pathname)) ||
            (await caches.match("/offline")) ||
            Response.error(),
        ),
    );
  }
});
