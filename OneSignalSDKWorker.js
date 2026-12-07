const CACHE_NAME = 'medplus-cache-v5.11';
const SHELL_FILES = [
    './',
    'index.html',
    'manifest.json',
    'icons/icon-192x192.png',
    'tools/ks/ks.webp',
    'tools/tiemtruyen/tiem.webp',
    'tools/ttthuoc/TTthuoc.webp',
    'tools/tuongki/tuongki.webp',
];

async function cacheAppShell() {
    const cache = await caches.open(CACHE_NAME);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    try {
        await Promise.allSettled(SHELL_FILES.map(path => {
            const url = new URL(path, self.registration.scope);
            return cache.add(new Request(url, { cache: 'reload', signal: controller.signal }));
        }));
    } finally {
        clearTimeout(timeout);
    }
}

self.addEventListener('install', event => {
    // Offline files are optional during push worker installation.
    event.waitUntil(cacheAppShell().catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
    const cleanup = caches.keys().then(keys => Promise.all(
        keys.filter(key => key.startsWith('medplus-cache-') && key !== CACHE_NAME)
            .map(key => caches.delete(key))
    )).catch(() => {});
    event.waitUntil(Promise.all([self.clients.claim(), cleanup]));
});

self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.method !== 'GET' || request.cache === 'no-store' ||
            new URL(request.url).origin !== self.location.origin) return;

    const cache = caches.open(CACHE_NAME).catch(() => null);
    const cached = options => cache.then(bucket => bucket?.match(request, options)).catch(() => undefined);
    const fresh = fetch(request).then(async response => {
        if (response.ok && response.type === 'basic') {
            const bucket = await cache;
            if (bucket) await bucket.put(request, response.clone()).catch(() => {});
        }
        return response;
    });

    if (request.mode === 'navigate' || request.destination === 'manifest') {
        event.respondWith(fresh.catch(async () => {
            return await cached({ ignoreSearch: true }) || Response.error();
        }));
    } else {
        event.waitUntil(fresh.catch(() => {}));
        event.respondWith(cached().then(response => response || fresh.catch(() => Response.error())));
    }
});

importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');
