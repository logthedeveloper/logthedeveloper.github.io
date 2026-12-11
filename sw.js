importScripts("/vendor/scramjet/1.1.0/scramjet.all.js");

const { ScramjetServiceWorker } = self.$scramjetLoadWorker();
const scramjet = new ScramjetServiceWorker();
const scramjetPrefix = new URL("/~/sj/", self.location.origin).href;
const scramjetWasm = new URL("/vendor/scramjet/1.1.0/scramjet.wasm.wasm", self.location.origin).href;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

addEventListener("fetch", (event) => {
  const requestUrl = event.request.url;
  const isScramjetWasm = requestUrl.startsWith(scramjetWasm);
  if (!requestUrl.startsWith(scramjetPrefix) && !isScramjetWasm) return;

  event.respondWith((async () => {
    await scramjet.loadConfig();
    if (!scramjet.config) {
      if (isScramjetWasm) return fetch(event.request);
      return new Response("Scramjet is not initialized yet.", { status: 503 });
    }

    if (scramjet.route(event)) {
      return scramjet.fetch(event);
    }
    return fetch(event.request);
  })());
});
