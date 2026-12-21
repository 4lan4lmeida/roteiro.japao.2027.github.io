/* Japão 2027 — Offline-First PWA Service Worker (Android Chrome & iOS Safari) */
const CACHE_VERSION = 'japao2027-v67';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;
const MEDIA_CACHE = 'japao2027-media-v2';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './modules/screens-extra.js',
  './modules/map-engine.js',
  './modules/dados-sync.js',
  './modules/search-qa.js',
  './modules/meals-catalog.js',
  './data/trip-data.js',
  './data/guias.json',
  './routes.json',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './assets/hero-tokyo.jpg',
  './assets/hero-kyoto.jpg',
  './assets/hero-osaka.jpg',
  './assets/hero-gastos.jpg',
  './assets/hero-checklist.jpg',
  './assets/hero-uteis.jpg'
];

const DAY_IMAGE_ASSETS = [
  './images/01-Toquio/D01_Toquio_Chegada-Ginza-leve_ACERVO.webp',
  './images/01-Toquio/D01_Toquio_Access-Express-Higashi-Ginza_ACERVO.webp',
  './images/01-Toquio/D01_Toquio_Beco-gastronomico-em-Ginza_ACERVO.webp',
  './images/01-Toquio/D02_Toquio_Shibuya-Harajuku-Pokemon_ACERVO.webp',
  './images/01-Toquio/D02_Toquio_Santuario-Meiji-Jingu_ACERVO.webp',
  './images/01-Toquio/D02_Toquio_Harajuku-Takeshita-Street_ACERVO.webp',
  './images/01-Toquio/D03_Toquio_Tokyo-Disneyland_ACERVO.webp',
  './images/01-Toquio/D03_Toquio_Parada-eletrica-noturna_ACERVO.webp',
  './images/01-Toquio/D04_Toquio_Asakusa-Akihabara_ACERVO.webp',
  './images/01-Toquio/D04_Toquio_Akihabara-Electric-Town_ACERVO.webp',
  './images/01-Toquio/D04_Toquio_Tonkotsu-Ramen-artesanal_ACERVO.webp',
  './images/01-Toquio/D05_Toquio_Tokyo-DisneySea_ACERVO.webp',
  './images/01-Toquio/D05_Toquio_Show-noturno-nas-aguas_ACERVO.webp',
  './images/01-Toquio/D06_Toquio_Hakone-Bloco-Clima_ACERVO.webp',
  './images/01-Toquio/D06_Toquio_Teleferico-sobre-Owakudani_ACERVO.webp',
  './images/01-Toquio/D07_Toquio_Kamakura-Bloco-Clima_ACERVO.webp',
  './images/01-Toquio/D07_Toquio_Trem-Enoden-na-costa-de-Shonan_ACERVO.webp',
  './images/01-Toquio/D08_Toquio_Respiro-Shinjuku-Takkyubin_ACERVO.webp',
  './images/01-Toquio/D08_Toquio_Jardim-Shinjuku-Gyoen_ACERVO.webp',
  './images/01-Toquio/D09_Toquio_Kawaguchiko-Chureito-Pagoda_ACERVO.webp',
  './images/01-Toquio/D09_Toquio_Margem-do-Lago-Kawaguchiko_ACERVO.webp',
  './images/02-Quioto/D10_Quioto_Shinkansen-Quioto-teamLab-Gion_ACERVO.webp',
  './images/02-Quioto/D10_Quioto_Tokaido-Shinkansen-rumo-a-Quioto_ACERVO.webp',
  './images/02-Quioto/D10_Quioto_Arte-imersiva-em-Quioto_ACERVO.webp',
  './images/02-Quioto/D11_Quioto_Fushimi-Inari-Nishiki-To-ji-Noite_ACERVO.webp',
  './images/02-Quioto/D11_Quioto_Iluminacao-Noturna-Templo-To-ji_ACERVO.webp',
  './images/02-Quioto/D11_Quioto_Nishiki-Market_ACERVO.webp',
  './images/02-Quioto/D12_Quioto_Ginkaku-ji-Philosopher-s-Path-Nanzen-ji_ACERVO.webp',
  './images/02-Quioto/D12_Quioto_Ginkaku-ji-Jardim-de-Areia_ACERVO.webp',
  './images/02-Quioto/D12_Quioto_Aqueduto-de-tijolos-de-Nanzen-ji_ACERVO.webp',
  './images/02-Quioto/D13_Quioto_Arashiyama-Kinkaku-ji-Ryoan-ji_ACERVO.webp',
  './images/02-Quioto/D13_Quioto_Bambuzal-de-Arashiyama_ACERVO.webp',
  './images/02-Quioto/D13_Quioto_Jardim-Zen-Ryoan-ji_ACERVO.webp',
  './images/02-Quioto/D14_Quioto_Nara-Bate-volta_ACERVO.webp',
  './images/02-Quioto/D14_Quioto_Lanternas-de-pedra-de-Kasuga-Taisha_ACERVO.webp',
  './images/02-Quioto/D15_Quioto_Kiyomizu-dera-Higashiyama-Kodai-ji-Noite_ACERVO.webp',
  './images/02-Quioto/D15_Quioto_Terraco-de-Kiyomizu-dera-ao-por-do-sol_ACERVO.webp',
  './images/02-Quioto/D15_Quioto_Ladeiras-de-Sannenzaka-Ninenzaka_ACERVO.webp',
  './images/03-Osaka/D16_Osaka_Quioto-Osaka-Namba-Dotonbori_ACERVO.webp',
  './images/03-Osaka/D16_Osaka_Beco-Hozenji-Yokocho_ACERVO.webp',
  './images/03-Osaka/D17_Osaka_Universal-Studios-Japan-USJ_ACERVO.webp',
  './images/03-Osaka/D17_Osaka_Mundo-colorido-de-jogos-em-Osaka_ACERVO.webp',
  './images/03-Osaka/D18_Osaka_Castelo-de-Himeji-Shinsaibashi-Dotonbori_ACERVO.webp',
  './images/03-Osaka/D18_Osaka_Okonomiyaki-na-chapa-em-Dotonbori_ACERVO.webp',
  './images/03-Osaka/D19_Osaka_Hiroshima-Miyajima-Momijidani_ACERVO.webp',
  './images/03-Osaka/D19_Osaka_Vale-de-bordos-em-Momijidani-Park_ACERVO.webp',
  './images/03-Osaka/D19_Osaka_Memorial-da-Paz-de-Hiroshima_ACERVO.webp',
  './images/03-Osaka/D20_Osaka_Castelo-de-Osaka-Compras-Finais_ACERVO.webp',
  './images/03-Osaka/D20_Osaka_Kushikatsu-despedida-em-Osaka_ACERVO.webp',
  './images/04-Retorno/D21_Voo_Retorno-Osaka-KIX-Brasil_ACERVO.webp',
  './images/04-Retorno/D21_Voo_Nankai-Rapi-t-cruzando-a-baia_ACERVO.webp'
];

const FOOD_IMAGE_ASSETS = [
  './assets/food/wagyu.webp',
  './assets/food/yakiniku.webp',
  './assets/food/tonkatsu.webp',
  './assets/food/kushikatsu.webp',
  './assets/food/tempura.webp',
  './assets/food/udon.webp',
  './assets/food/curry.webp',
  './assets/food/ramen.webp',
  './assets/food/shoyu-ramen.webp',
  './assets/food/tsukemen.webp',
  './assets/food/sushi.webp',
  './assets/food/maguro-don.webp',
  './assets/food/gyudon.webp',
  './assets/food/okonomiyaki.webp',
  './assets/food/ramen-kyoto.webp',
  './assets/food/market.webp',
  './assets/food/ginza-dining.webp',
  './assets/food/harajuku-sweets.webp',
  './assets/food/osaka-street.webp',
  './assets/food/dotonbori-night.webp'
];

const CACHEABLE_EXTERNAL_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'unpkg.com',
  'upload.wikimedia.org',
  'en.wikipedia.org',
  'server.arcgisonline.com',
  'tile.openstreetmap.org',
  'cyberjapandata.gsi.go.jp',
  'cdn.jsdelivr.net'
];

async function precacheMedia() {
  try {
    const cache = await caches.open(MEDIA_CACHE);
    const pending = [];
    for (const path of [...DAY_IMAGE_ASSETS, ...FOOD_IMAGE_ASSETS]) {
      const hit = await cache.match(path, { ignoreSearch: true });
      if (!hit) pending.push(path);
    }
    for (let i = 0; i < pending.length; i += 4) {
      const batch = pending.slice(i, i + 4);
      await Promise.allSettled(
        batch.map(async path => {
          const res = await fetch(path);
          if (res && res.ok) await cache.put(path, res);
        })
      );
    }
  } catch (_) {}
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('message', event => {
  const msg = event.data;
  if (msg === 'SKIP_WAITING' || (msg && msg.type === 'SKIP_WAITING')) {
    self.skipWaiting();
  } else if (msg && msg.type === 'PRECACHE_MEDIA') {
    event.waitUntil(precacheMedia());
  }
});

// Range Request (206 Partial Content) helper for offline .pmtiles / binary slices
async function respondWithRange(req, cacheName) {
  const rangeHdr = req.headers.get('range');
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req.url, { ignoreSearch: false });
  if (!cached) return fetch(req);
  if (!rangeHdr) return cached;
  const buf = await cached.arrayBuffer();
  const m = /bytes=(\d+)-(\d*)/.exec(rangeHdr);
  if (!m) return cached;
  const start = Number(m[1]);
  const end = m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
  if (start > end || start >= buf.byteLength) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buf.byteLength}` } });
  }
  const slice = buf.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
      'Content-Length': String(slice.byteLength),
      'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k !== STATIC_CACHE && k !== RUNTIME_CACHE && k !== MEDIA_CACHE)
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
      .then(() => precacheMedia())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // 0. Range Requests (206 Partial Content) for .pmtiles or ranged binary assets
  if (req.headers.has('range') || url.pathname.endsWith('.pmtiles')) {
    event.respondWith(respondWithRange(req, RUNTIME_CACHE));
    return;
  }

  // 0b. Data JSONs (data/*.json & routes.json): Stale-While-Revalidate
  if (url.origin === self.location.origin && (url.pathname.includes('/data/') || url.pathname.endsWith('/routes.json'))) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(cache =>
        cache.match(req, { ignoreSearch: true }).then(cached => {
          const net = fetch(req).then(res => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          }).catch(() => cached);
          return cached || net;
        })
      )
    );
    return;
  }

  // 1. Same-origin local itinerary & food images: Cache-first via MEDIA_CACHE (100% offline-ready)
  if (url.origin === self.location.origin && (url.pathname.includes('/images/') || url.pathname.includes('/assets/food/'))) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(cache =>
        cache.match(req, { ignoreSearch: true }).then(cached => {
          if (cached) return cached;
          return fetch(req).then(res => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          });
        })
      )
    );
    return;
  }

  // 2. Same-origin navigations & app shell: network-first for HTML/CSS/JS, cache-first for static assets
  if (url.origin === self.location.origin) {
    const isHtmlNav = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
    if (isHtmlNav) {
      event.respondWith(
        fetch(req, { cache: 'no-cache' })
          .then(res => {
            if (res && res.ok) {
              const copy1 = res.clone();
              const copy2 = res.clone();
              caches.open(STATIC_CACHE).then(cache => {
                cache.put('./index.html', copy1).catch(() => {});
                cache.put('./', copy2).catch(() => {});
              }).catch(() => {});
            }
            return res;
          })
          .catch(() => caches.match(req, { ignoreSearch: true }).then(c => c || caches.match('./index.html') || caches.match('./')))
      );
      return;
    }
    const isCodeAsset = url.pathname.endsWith('.css') || url.pathname.endsWith('.js');
    if (isCodeAsset) {
      event.respondWith(
        fetch(req, { cache: 'no-cache' })
          .then(res => {
            if (res && res.ok) {
              const copy1 = res.clone();
              const copy2 = res.clone();
              const bareKey = new URL(url.pathname, self.location.origin).href;
              caches.open(STATIC_CACHE).then(cache => {
                cache.put(req, copy1).catch(() => {});
                if (bareKey !== req.url) cache.put(bareKey, copy2).catch(() => {});
              }).catch(() => {});
            }
            return res;
          })
          .catch(() => caches.match(req, { ignoreSearch: true }))
      );
      return;
    }
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then(cached => {
        const net = fetch(req)
          .then(res => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(STATIC_CACHE).then(cache => cache.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached || caches.match('./index.html') || caches.match('./'));
        return cached || net;
      })
    );
    return;
  }

  // 3. Cacheable static external assets (fonts, Leaflet, map tiles, restaurant photos): Cache-first + background refresh
  if (CACHEABLE_EXTERNAL_HOSTS.some(h => url.hostname === h || url.hostname.endsWith('.' + h))) {
    event.respondWith(
      caches.match(req).then(cached => {
        const net = fetch(req).then(res => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then(cache => cache.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
  }
});
