/*
 * Application Idjô Académie : affiche une page claire quand il n'y a pas de connexion.
 * Aucune page de l'élève et aucune vidéo n'est gardée sur le téléphone.
 * Si tu modifies hors-ligne.html, change le numéro de CACHE.
 */
const CACHE = "idjo-app-1";
const HORS_LIGNE = "/hors-ligne.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(HORS_LIGNE, { cache: "reload" }))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n.startsWith("idjo-app-") && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.mode !== "navigate" || r.method !== "GET") return;
  if (!/^\/(espace|compte|admin)(\/|$)/.test(new URL(r.url).pathname)) return;
  e.respondWith(fetch(r).catch(() => caches.match(HORS_LIGNE).then((p) => p || Response.error())));
});
