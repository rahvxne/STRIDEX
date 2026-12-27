// Keep account data, forms, and authenticated HTML out of Cache Storage.
const offline = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#040404"><title>STRIDEX offline</title>
<style>
body{background:#040404;color:#D8FF43;margin:0;display:grid;place-items:center;min-height:100svh;text-align:center;font:1rem/1.5 system-ui}
main{padding:1.5rem}h1{font:italic 900 3rem Arial;letter-spacing:-.06em}
a{display:inline-block;margin:1rem;padding:.9rem 1.6rem;border-radius:5rem;background:#D8FF43;color:#040404;text-decoration:none;font-weight:bold}
</style><main><h1>STRIDEX</h1><p>You're offline. Reconnect to open your dashboard.</p><a href="/">Try again</a></main></html>`;

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname !== "/") return;
  event.respondWith(fetch(request).catch(() => new Response(offline, {
    headers: {"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}
  })));
});
