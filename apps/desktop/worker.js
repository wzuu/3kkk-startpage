// Keep the previous version active until the full offline set is available.
// Fingerprinted assets may be reused, but the HTML and manifest must be fresh.
async function install() {
  const cache = await caches.open(cacheName);
  // The smaller wallpaper doubles as an offline fallback on large displays.
  // Do not download both sizes on every install.
  const shell = files.filter(
    (url) =>
      url === "/index.html" ||
      url === "/blue.webp" ||
      /^\/assets\/index-/.test(url),
  );
  const pending = files.filter(
    (url) => url !== "/blue-hd.webp" && !shell.includes(url),
  );
  async function store(url) {
    if (url.startsWith("/assets/")) {
      const hit = await caches.match(url);
      if (hit) return cache.put(url, hit);
      return cache.add(
        new Request(url, { cache: "force-cache", priority: "low" }),
      );
    }
    return cache.add(
      new Request(url.replace(/index\.html$/, ""), {
        cache:
          self.registration.active || url === "/index.html"
            ? "reload"
            : "force-cache",
        priority: "low",
      }),
    );
  }
  await Promise.all(shell.map(store));
  // Give the first interaction priority before preparing secondary pages.
  await new Promise((resolve) => setTimeout(resolve, 1500));
  while (pending.length) await Promise.all(pending.splice(0, 3).map(store));
}
self.addEventListener("install", (event) => event.waitUntil(install()));
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (/^3kkk-[0-9a-f]{14}$/.test(k) && k !== cacheName)
          await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("message", (e) => {
  if (e.data === "activate") self.skipWaiting();
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  const key = url.pathname.replace(/index\.html$/, "");
  if (key === "/blue-hd.webp") {
    e.respondWith(
      (async () => {
        const cache = await caches.open(cacheName);
        const hit = await cache.match(key);
        if (hit) return hit;
        try {
          const response = await fetch(e.request);
          if (response.ok) {
            await cache.put(key, response.clone()).catch(() => {});
            return response;
          }
        } catch {}
        return (await cache.match("/blue.webp")) || Response.error();
      })(),
    );
    return;
  }
  if (key === "/" || files.includes(key))
    e.respondWith(
      caches
        .open(cacheName)
        .then(async (cache) => (await cache.match(key)) || fetch(e.request)),
    );
});
