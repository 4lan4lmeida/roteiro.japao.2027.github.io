// @ts-check
// Japão 2027 — Engine de Mapa Interativo (Leaflet + Vetorial Offline + GPX/GeoJSON, lazy-loaded)
// === INTERACTIVE FULLSCREEN MAP ENGINE + OSRM ROUTES + BOTTOM SHEET ===
const MAP_OVERVIEW_PALETTE = ['#C44941', '#D4A359', '#4E7AE8', '#2FA889', '#9B6EE8'];
const CITY_URBAN_CENTER = {
 'Tóquio': [35.6812, 139.7671],
 'Quioto': [35.0023, 135.7589],
 'Osaka': [34.6687, 135.5013]
};
let ROUTES_CACHE = null;
let routesLoadPromise = null;
let OSRM_HYDRATING = new Set();
let osrmQueue = [];
let osrmQueueRunning = false;
let leafletLoadPromise = null;
let activeFullMap = null;
let vecMapCtrl = null;
let mapDragWired = false;
let mapShellBuilt = false;

function getCitySingleColor(base) {
 if (base === 'Tóquio') return '#C44941';
 if (base === 'Quioto') return '#D4A359';
 return '#4E7AE8';
}

function getDayRouteColor(diaNum, overviewMode) {
 const d = DIAS[diaNum - 1];
 if (!overviewMode && d) return getCitySingleColor(d.base);
 return MAP_OVERVIEW_PALETTE[(Math.max(1, diaNum) - 1) % MAP_OVERVIEW_PALETTE.length];
}


function loadRoutesJson() {
 if (ROUTES_CACHE) return Promise.resolve(ROUTES_CACHE);
 if (routesLoadPromise) return routesLoadPromise;
 const mergeLocal = baseObj => {
  const out = Object.assign({}, baseObj || {});
  try {
   const saved = JSON.parse(localStorage.getItem('j27.osrmRoutes.v1') || '{}');
   Object.keys(saved || {}).forEach(k => {
    if (saved[k] && Array.isArray(saved[k].segments)) out[k] = saved[k];
   });
  } catch (_) {}
  return out;
 };
 routesLoadPromise = fetch('./routes.json', { cache: 'force-cache' })
  .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
  .then(data => { ROUTES_CACHE = mergeLocal(data); return ROUTES_CACHE; })
  .catch(() => { ROUTES_CACHE = mergeLocal({}); return ROUTES_CACHE; });
 return routesLoadPromise;
}

function buildSegmentsFromGeometry(geom) {
 const segs = [];
 if (!Array.isArray(geom) || geom.length < 2) return segs;
 let curSolid = [geom[0]];
 for (let i = 1; i < geom.length; i++) {
  const prev = geom[i - 1];
  const cur = geom[i];
  const jumpKm = haversineKm(prev, cur);
  if (jumpKm > 28) {
   if (curSolid.length >= 2) segs.push({ coords: curSolid, dashed: false });
   segs.push({ coords: [prev, cur], dashed: true });
   curSolid = [cur];
  } else {
   curSolid.push(cur);
  }
 }
 if (curSolid.length >= 2) segs.push({ coords: curSolid, dashed: false });
 return segs;
}

function getDayRouteData(diaNum) {
 const d = DIAS[diaNum - 1];
 if (!d) return { geometry: [], segments: [], distanceKm: 0, stops: [], source: 'fallback' };
 const stops = (d.cron || []).map((c, idx) => ({
  idx,
  num: idx + 1,
  h: c.h || '',
  label: c.mapNome || c.a || `Parada ${idx + 1}`,
  fullTitle: c.a || c.mapNome || `Parada ${idx + 1}`,
  coords: Array.isArray(c.coords) && c.coords.length === 2 ? c.coords : null,
  mapUrl: c.mapUrl || ''
 })).filter(s => s.coords);

 const entry = ROUTES_CACHE && ROUTES_CACHE[String(diaNum)];
 if (entry && Array.isArray(entry.segments) && entry.segments.length && Number.isFinite(entry.distanceKm)) {
  const flat = [];
  entry.segments.forEach(sg => (sg.coords || []).forEach(pt => flat.push(pt)));
  return { geometry: flat, segments: entry.segments, distanceKm: entry.distanceKm, stops, source: entry.source || 'osrm' };
 }
 if (entry && Array.isArray(entry.geometry) && entry.geometry.length >= 2 && Number.isFinite(entry.distanceKm)) {
  return {
   geometry: entry.geometry,
   segments: buildSegmentsFromGeometry(entry.geometry),
   distanceKm: entry.distanceKm,
   stops,
   source: entry.source || 'fallback'
  };
 }

 const pts = stops.map(s => s.coords);
 let km = 0;
 for (let i = 1; i < pts.length; i++) km += haversineKm(pts[i - 1], pts[i]) * 1.25;
 return {
  geometry: pts,
  segments: buildSegmentsFromGeometry(pts),
  distanceKm: Number(Math.max(0.1, km).toFixed(1)),
  stops,
  source: 'fallback'
 };
}

function getRouteMidpoint(rd, filterBase) {
 const cityCenter = CITY_URBAN_CENTER[filterBase];
 let candSeg = null;
 if (cityCenter) {
  candSeg = rd.segments.find(sg => !sg.dashed && sg.coords.some(pt => haversineKm(cityCenter, pt) <= 22));
 }
 if (!candSeg) candSeg = rd.segments.find(sg => !sg.dashed) || rd.segments[0];
 if (candSeg && candSeg.coords && candSeg.coords.length >= 2) {
  const stopPts = (rd.stops || []).map(s => s.coords);
  const cands = [];
  for (let i = 0; i < candSeg.coords.length - 1; i++) {
   const a = candSeg.coords[i], b = candSeg.coords[i + 1];
   cands.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  }
  let best = cands[0], bestMinD = -1;
  for (const pt of cands) {
   let minD = Infinity;
   for (const sp of stopPts) {
    const d = haversineKm(pt, sp);
    if (d < minD) minD = d;
   }
   if (minD > bestMinD) {
    bestMinD = minD;
    best = pt;
   }
  }
  return best;
 }
 if (candSeg && candSeg.coords && candSeg.coords.length) return candSeg.coords[0];
 return rd.stops[0] ? rd.stops[0].coords : null;
}

async function hydrateOsrmRoutesForDays(diaNums) {
 if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
 if (!ROUTES_CACHE) ROUTES_CACHE = {};
 const priDia = Number(mapFilterDia !== 'all' ? mapFilterDia : (mapHighlightDia || E.rotDia || 1));
 const ordered = [...new Set([priDia, ...diaNums])].filter(dn => {
  const cur = ROUTES_CACHE[String(dn)];
  return dn >= 1 && dn <= DIAS.length && (!cur || cur.source !== 'osrm') && !OSRM_HYDRATING.has(dn);
 });
 ordered.forEach(dn => { if (!osrmQueue.includes(dn)) osrmQueue.push(dn); });
 if (osrmQueueRunning || !osrmQueue.length) return;
 osrmQueueRunning = true;
 try {
  while (osrmQueue.length) {
   const dn = osrmQueue.shift();
   const cur = ROUTES_CACHE[String(dn)];
   if ((cur && cur.source === 'osrm') || OSRM_HYDRATING.has(dn)) continue;
   OSRM_HYDRATING.add(dn);
   let dayUpdated = false;
   try {
    const d = DIAS[dn - 1];
    if (!d) continue;
    const pts = [];
    (d.cron || []).forEach(c => {
     if (Array.isArray(c.coords) && c.coords.length === 2) {
      if (!pts.length || haversineKm(pts[pts.length - 1], c.coords) >= 0.025) pts.push(c.coords);
     }
    });
    if (pts.length < 2) continue;
    const segs = [];
    let totalKm = 0;
    let osrmHits = 0;
    let localAttempted = 0;
    for (let i = 0; i < pts.length - 1; i++) {
     const a = pts[i], b = pts[i + 1];
     const dist = haversineKm(a, b);
     if (dist > 45) {
      segs.push({ coords: [a, b], dashed: true });
      totalKm += dist * 1.15;
      continue;
     }
     localAttempted++;
     const prof = dist <= 4.5 ? 'foot' : 'driving';
     let segDone = false;
     try {
      const url = `https://router.project-osrm.org/route/v1/${prof}/${a[1]},${a[0]};${b[1]},${b[0]}?overview=simplified&geometries=geojson`;
      const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
      if (res.ok) {
       const j = await res.json();
       const rt = j && j.routes && j.routes[0];
       if (rt && rt.geometry && Array.isArray(rt.geometry.coordinates) && rt.geometry.coordinates.length >= 2) {
        const coords = rt.geometry.coordinates.map(([ln, la]) => [Number(la.toFixed(5)), Number(ln.toFixed(5))]);
        segs.push({ coords, dashed: false });
        totalKm += (Number(rt.distance) || dist * 1000) / 1000;
        osrmHits++;
        segDone = true;
       }
      }
     } catch (_) {}
     if (!segDone) {
      segs.push({ coords: [a, b], dashed: dist > 25 });
      totalKm += dist * 1.25;
     }
    }
    if (osrmHits > 0 && segs.length) {
     ROUTES_CACHE[String(dn)] = {
      segments: segs,
      distanceKm: Number(Math.max(0.1, totalKm).toFixed(1)),
      source: osrmHits >= localAttempted ? 'osrm' : 'hybrid'
     };
     dayUpdated = true;
     try {
      const saved = JSON.parse(localStorage.getItem('j27.osrmRoutes.v1') || '{}');
      saved[String(dn)] = ROUTES_CACHE[String(dn)];
      localStorage.setItem('j27.osrmRoutes.v1', JSON.stringify(saved));
     } catch (_) {}
    }
   } finally {
    OSRM_HYDRATING.delete(dn);
   }
   if (dayUpdated && activeScreen === 'roteiro' && routeViewMode === 'map') {
    const ovCard = $('rt-sheet-body')?.querySelector(`.rt-ov-card[data-map-ov-dia="${dn}"] .rt-ov-meta`);
    if (ovCard) {
     const dObj = DIAS[dn - 1];
     const rdUpd = getDayRouteData(dn);
     ovCard.textContent = `${formatKmPt(rdUpd.distanceKm)} · ${(dObj?.cron || []).length} paradas`;
    }
    if (mapFilterDia !== 'all' && Number(mapFilterDia) === dn) renderMapSheetOnly();
    renderMapCanvas({ skipFit: true });
   }
  }
 } finally {
  osrmQueueRunning = false;
 }
}

function getStopThumbUrl(diaNum, stopIdx) {
 return DAY_LOCAL_PHOTOS[diaNum]?.[stopIdx]?.src || '';
}

function getFilteredMapDias() {
 return DIAS.filter(d => {
  if (mapBaseFilter === 'Todas') return true;
  if (mapBaseFilter === 'Osaka') return d.base === 'Osaka' || d.base === 'Voo';
  return d.base === mapBaseFilter;
 });
}

function ensureLeafletLoaded() {
 if (window.L) return Promise.resolve(true);
 if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve(false);
 if (leafletLoadPromise) return leafletLoadPromise;
 leafletLoadPromise = new Promise(resolve => {
  let done = false;
  const finish = ok => { if (done) return; done = true; if (!ok) leafletLoadPromise = null; resolve(ok); };
  const timer = setTimeout(() => finish(Boolean(window.L)), 2800);
  try {
   if (!document.querySelector('link[data-leaflet-css]')) {
    const lnk = document.createElement('link');
    lnk.rel = 'stylesheet';
    lnk.dataset.leafletCss = '1';
    lnk.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(lnk);
   }
   const loadScript = (url, nextUrl) => {
    const sc = document.createElement('script');
    sc.src = url;
    sc.async = true;
    sc.onload = () => { clearTimeout(timer); finish(Boolean(window.L)); };
    sc.onerror = () => {
     if (nextUrl) loadScript(nextUrl, null);
     else { clearTimeout(timer); finish(false); }
    };
    document.head.appendChild(sc);
   };
   loadScript(
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
    'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'
   );
  } catch (_) {
   clearTimeout(timer);
   finish(false);
  }
 });
 return leafletLoadPromise;
}

function syncMapViewportMetrics() {
 const hdr = $('hdr')?.getBoundingClientRect();
 const nav = $('nav')?.getBoundingClientRect();
 const topPx = Math.max(0, Math.round(hdr ? hdr.bottom : 60));
 const navAtBottom = nav && nav.top > window.innerHeight * 0.5;
 const botPx = navAtBottom ? Math.max(76, Math.round(window.innerHeight - nav.top + 8)) : 0;
 document.documentElement.style.setProperty('--rt-map-top', `${topPx}px`);
 document.documentElement.style.setProperty('--rt-map-bot', `${botPx}px`);
 const sh = $('rt-map-sheet');
 if (sh) document.documentElement.style.setProperty('--rt-sheet-px', `${Math.round(sh.getBoundingClientRect().height || 240)}px`);
}


function inferStopCatIcon(c) {
 const s = norm((c.mapNome || '') + ' ' + (c.a || ''));
 if (/hotel|fresa|sotetsu|check-in|check-out|lavanderia/.test(s)) return 'hotel';
 if (/narita|kix|shinkansen|estacao|trem|metro|balsa|pier|rapit|odakyu|kintetsu|maihama|onibus|coin locker/.test(s)) return 'train';
 if (/ramen|almoco|jantar|cafe|sushiro|ichiran|okonomiyaki|takoyaki|wanaka|kushikatsu|daruma|tsujiri|houtou|omen|sukiya|tobiushi|inoichi|cremia|nakatanidou|shirasu/.test(s)) return 'meal';
 if (/sakazen|abc-mart|mandarake|don quijote|biccamera|shopping|teramachi|nakamise|nishiki|compras|shinsaibashi|dotonbori/.test(s)) return 'bag';
 return 'ticket';
}

function getDisplayPinCoords(stops) {
 const seen = {};
 return stops.map(s => {
  const key = s.coords[0].toFixed(4) + ',' + s.coords[1].toFixed(4);
  const k = seen[key] || 0;
  seen[key] = k + 1;
  if (k === 0) return s.coords;
  const ang = (k * 65 * Math.PI) / 180;
  const rad = 0.00042 * Math.ceil(k / 4);
  return [s.coords[0] + Math.sin(ang) * rad, s.coords[1] + Math.cos(ang) * rad];
 });
}

function applySheetSnap(snap, immediate = false) {
 const sh = $('rt-map-sheet');
 if (!sh) return;
 mapSnapState = snap;
 sh.style.height = '';
 if (immediate) sh.classList.add('is-dragging');
 sh.dataset.snap = snap;
 if (immediate) sh.classList.remove('is-dragging');
 setTimeout(() => {
  syncMapViewportMetrics();
  if (activeFullMap) { try { activeFullMap.invalidateSize(); } catch (_) {} }
 }, 250);
}

function buildInteractiveMapShell() {
 const shell = $('rt-map-shell');
 if (!shell) return;
 if (mapShellBuilt && $('rt-map-canvas') && $('rt-map-sheet')) return;
 const initDia = mapFilterDia === 'all' ? (mapHighlightDia || E.rotDia || 1) : Number(mapFilterDia);
 const initDayObj = DIAS[initDia - 1] || DIAS[0];
 shell.innerHTML = `
  <div id="rt-map-canvas" class="rt-map-canvas" aria-label="Canvas do mapa do Japão"></div>
  <div class="rt-map-fab-stack">
   <button type="button" class="rt-map-fab" id="btn-map-center" aria-label="Centralizar rota do dia" title="Centralizar rota">${svgIcon('crosshair', 'ui-ico')}</button>
   <button type="button" class="rt-map-fab" id="btn-map-gps" aria-label="Minha localização GPS" title="Minha localização">${svgIcon('compass', 'ui-ico')}</button>
  </div>
  <section id="rt-map-sheet" class="rt-map-sheet" data-snap="${mapSnapState}" aria-label="Detalhes de rotas e paradas">
   <div id="rt-sheet-head" class="rt-sheet-head" role="button" tabindex="0" aria-label="Arrastar ou alternar altura da gaveta">
    <div class="rt-sheet-grip" aria-hidden="true"></div>
    <div class="rt-sheet-title-row">
     <img id="rt-sheet-hero-thumb" class="rt-sheet-hero-thumb" src="${esc(getDayCoverUrl(initDayObj.dia, initDayObj.base))}" alt="">
     <div>
      <div class="rt-sheet-title" id="rt-sheet-title">Japão 2027</div>
      <div class="rt-sheet-sub" id="rt-sheet-sub">21 dias · 127 paradas</div>
     </div>
    </div>
   </div>
   <div class="rt-sheet-bases" id="rt-sheet-bases" role="tablist" aria-label="Filtrar por cidade-base"></div>
   <div class="rt-sheet-chips" id="rt-sheet-chips" role="tablist" aria-label="Filtrar por dia"></div>
   <div class="rt-sheet-body" id="rt-sheet-body"></div>
   <div class="rt-sheet-actions" id="rt-sheet-actions"></div>
  </section>`;
 mapShellBuilt = true;
 wireInteractiveSheetEvents();
}

function wireInteractiveSheetEvents() {
 if (mapDragWired) return;
 mapDragWired = true;

 const shell = $('rt-map-shell');
 if (!shell) return;

 const head = $('rt-sheet-head');
 const sh = $('rt-map-sheet');
 if (head && sh) {
  let dragStartY = 0;
  let dragStartH = 0;
  let dragging = false;
  let moved = false;

  const getShellH = () => Math.max(320, shell.getBoundingClientRect().height || 640);

  head.addEventListener('pointerdown', e => {
   if (e.button && e.button !== 0) return;
   dragging = true;
   moved = false;
   dragStartY = e.clientY;
   dragStartH = sh.getBoundingClientRect().height;
   sh.classList.add('is-dragging');
   try { head.setPointerCapture(e.pointerId); } catch (_) {}
  });
  head.addEventListener('pointermove', e => {
   if (!dragging) return;
   const dy = e.clientY - dragStartY;
   if (Math.abs(dy) > 5) moved = true;
   const shellH = getShellH();
   const minH = 86;
   const maxH = Math.round(shellH * 0.88);
   const nextH = Math.max(minH, Math.min(maxH, dragStartH - dy));
   sh.style.height = `${nextH}px`;
  });
  const finishDrag = e => {
   if (!dragging) return;
   dragging = false;
   sh.classList.remove('is-dragging');
   try { head.releasePointerCapture(e.pointerId); } catch (_) {}
   if (!moved) {
    const next = mapSnapState === 'collapsed' ? 'half' : (mapSnapState === 'half' ? 'expanded' : 'collapsed');
    applySheetSnap(next);
    return;
   }
   const shellH = getShellH();
   const ratio = sh.getBoundingClientRect().height / shellH;
   const snaps = [
    { k: 'collapsed', v: 0.16 },
    { k: 'half', v: 0.48 },
    { k: 'expanded', v: 0.85 }
   ];
   let best = snaps[0];
   for (const s of snaps) {
    if (Math.abs(ratio - s.v) < Math.abs(ratio - best.v)) best = s;
   }
   applySheetSnap(best.k);
  };
  head.addEventListener('pointerup', finishDrag);
  head.addEventListener('pointercancel', finishDrag);
  head.addEventListener('keydown', e => {
   if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    const next = mapSnapState === 'collapsed' ? 'half' : (mapSnapState === 'half' ? 'expanded' : 'collapsed');
    applySheetSnap(next);
   }
  });
 }

 shell.addEventListener('click', e => {
  const baseBtn = e.target.closest('[data-map-base]');
  if (baseBtn) {
   mapBaseUserPicked = true;
   mapBaseFilter = baseBtn.dataset.mapBase;
   const vis = getFilteredMapDias();
   if (mapFilterDia !== 'all' && !vis.some(x => x.dia === Number(mapFilterDia))) {
    mapFilterDia = 'all';
   }
   if (!vis.some(x => x.dia === Number(mapHighlightDia))) {
    mapHighlightDia = vis[0]?.dia || null;
   }
   mapSelectedStop = null;
   renderInteractiveMap();
   return;
  }

  const chipBtn = e.target.closest('[data-map-chip]');
  if (chipBtn) {
   const v = chipBtn.dataset.mapChip;
   if (v === 'all') {
    mapFilterDia = 'all';
    mapSelectedStop = null;
   } else {
    const dn = Number(v);
    mapFilterDia = dn;
    mapHighlightDia = dn;
    mapSelectedStop = null;
    setSelectedDia(dn, { render: false, keepMapFilter: true });
    updateHeader('roteiro');
   }
   renderInteractiveMap();
   return;
  }

  const ovCard = e.target.closest('[data-map-ov-dia]');
  if (ovCard) {
   const dn = Number(ovCard.dataset.mapOvDia);
   if (mapHighlightDia === dn && mapFilterDia === 'all') {
    mapFilterDia = dn;
    mapSelectedStop = null;
    setSelectedDia(dn, { render: false, keepMapFilter: true });
    updateHeader('roteiro');
    renderInteractiveMap();
   } else {
    mapHighlightDia = dn;
    mapSelectedStop = null;
    setSelectedDia(dn, { render: false, keepMapFilter: true });
    updateHeader('roteiro');
    renderMapSheetOnly();
    renderMapCanvas({ skipFit: true });
   }
   return;
  }

  const stopRow = e.target.closest('[data-map-stop]');
  if (stopRow) {
   const idx = Number(stopRow.dataset.mapStop);
   const dn = Number(mapFilterDia === 'all' ? (mapHighlightDia || E.rotDia) : mapFilterDia);
   mapSelectedStop = idx;
   if (mapSnapState === 'expanded') applySheetSnap('half');
   focusMapStop(dn, idx);
   renderMapSheetOnly();
   return;
  }

  if (e.target.closest('#btn-sheet-open-day')) {
   const dn = Number(mapFilterDia !== 'all' ? mapFilterDia : (mapHighlightDia || E.rotDia || 1));
   mapFilterDia = dn;
   setSelectedDia(dn, { render: false, keepMapFilter: true });
   setRoteiroMode('day');
   return;
  }

  if (e.target.closest('#btn-map-center')) {
   fitActiveMapBounds();
   return;
  }

  if (e.target.closest('#btn-map-gps')) {
   const btn = $('btn-map-gps');
   if (!navigator.geolocation) { showToast('GPS não disponível neste navegador'); return; }
   if (btn) btn.classList.add('is-busy');
   navigator.geolocation.getCurrentPosition(pos => {
    if (btn) btn.classList.remove('is-busy');
    mapUserGps = [pos.coords.latitude, pos.coords.longitude];
    renderMapCanvas({ skipFit: true });
    focusCoords(mapUserGps, 14);
    showToast('Localização atual exibida no mapa');
   }, () => {
    if (btn) btn.classList.remove('is-busy');
    showToast('Permita o GPS para exibir sua posição');
   }, { timeout: 7000 });
  }
 });
}

function getMapBottomPadPx() {
 const sh = $('rt-map-sheet');
 const h = sh ? Math.round(sh.getBoundingClientRect().height || 0) : 0;
 const canvas = $('rt-map-canvas');
 const ch = canvas ? Math.round(canvas.getBoundingClientRect().height || 640) : 640;
 return Math.min(Math.round(ch * 0.72), Math.max(100, h + 18));
}

function createOfflineVectorMap(container, isWashi) {
 container.innerHTML = `
  <div class="rt-vec-layer" id="rt-vec-layer">
   <svg class="rt-vec-svg" id="rt-vec-svg"></svg>
   <div class="rt-vec-pins" id="rt-vec-pins"></div>
   <div class="rt-vec-pop is-hidden" id="rt-vec-pop">
    <div class="rt-vec-pop-txt"><small id="rt-vec-pop-sub"></small><b id="rt-vec-pop-title"></b></div>
    <button type="button" class="modal-close-ico" style="width:34px;height:34px;min-height:34px" id="rt-vec-pop-close" aria-label="Fechar parada">${svgIcon('close', 'ui-ico-sm')}</button>
   </div>
  </div>`;

 const layer = $('rt-vec-layer');
 const svg = $('rt-vec-svg');
 const pinsEl = $('rt-vec-pins');
 const popEl = $('rt-vec-pop');
 if ($('rt-vec-pop-close')) $('rt-vec-pop-close').onclick = e => { e.stopPropagation(); popEl.classList.add('is-hidden'); };

 const state = {
  centerLat: 35.68,
  centerLng: 139.76,
  zoom: 12,
  lines: [],
  markers: [],
  anchor: null,
  userDot: null
 };

 const mercX = lng => ((lng + 180) / 360) * 256;
 const mercY = lat => {
  const rad = Math.max(-85, Math.min(85, lat)) * Math.PI / 180;
  return ((1 - Math.log(Math.tan(Math.PI / 4 + rad / 2)) / Math.PI) / 2) * 256;
 };
 const unmercX = x => (x / 256) * 360 - 180;
 const unmercY = y => {
  const n = Math.PI - (2 * Math.PI * y) / 256;
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
 };

 const project = (lat, lng) => {
  const w = container.clientWidth || 390;
  const h = container.clientHeight || 600;
  const scale = Math.pow(2, state.zoom);
  const cx = mercX(state.centerLng) * scale;
  const cy = mercY(state.centerLat) * scale;
  const px = mercX(lng) * scale - cx + w / 2;
  const py = mercY(lat) * scale - cy + h / 2;
  return [px, py];
 };

 const draw = () => {
  const w = container.clientWidth || 390;
  const h = container.clientHeight || 600;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const refColor = isWashi ? 'rgba(26,25,23,0.18)' : 'rgba(242,239,233,0.16)';
  const anchors = [
   [35.6812, 139.7671, '東京 Tóquio'],
   [35.6595, 139.7004, '渋谷 Shibuya'],
   [35.6915, 139.7011, '新宿 Shinjuku'],
   [35.7148, 139.7967, '浅草 Asakusa'],
   [35.0116, 135.7681, '京都 Quioto'],
   [34.6937, 135.5023, '大阪 Osaka'],
   [34.3853, 132.4553, '広島 Hiroshima']
  ];
  let svgHtml = '';
  for (const [la, ln, lbl] of anchors) {
   const [ax, ay] = project(la, ln);
   if (ax > -60 && ax < w + 60 && ay > -30 && ay < h + 30) {
    svgHtml += `<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2.5" fill="${refColor}"/>`;
    svgHtml += `<text x="${(ax + 6).toFixed(1)}" y="${(ay + 3).toFixed(1)}" fill="${refColor}" font-size="11" font-family="Noto Sans JP, sans-serif" font-weight="700">${lbl}</text>`;
   }
  }
  state.lines.forEach((ln, idx) => {
   if (!ln.coords || ln.coords.length < 2) return;
   const pts = ln.coords.map(([la, lno]) => {
    const [x, y] = project(la, lno);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
   }).join(' ');
   const sw = ln.weight || 4;
   const op = ln.opacity ?? 0.95;
   const dash = ln.dash ? ` stroke-dasharray="${ln.dash}"` : '';
   svgHtml += `<polyline points="${pts}" fill="none" stroke="transparent" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" data-vec-line="${idx}" style="cursor:pointer"/>`;
   svgHtml += `<polyline points="${pts}" fill="none" stroke="${ln.color}" stroke-width="${sw}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round"${dash} style="pointer-events:none"/>`;
  });
  svg.innerHTML = svgHtml;

  let pinsHtml = '';
  state.markers.forEach((m, idx) => {
   const [px, py] = project(m.lat, m.lng);
   if (px < -40 || px > w + 40 || py < -40 || py > h + 40) return;
   const topCls = m.selected ? ' is-top' : '';
   const op = m.opacity ?? 1;
   if (m.dayBadge) {
    pinsHtml += `<div class="rt-vec-pin-pos${topCls}" style="left:${px.toFixed(1)}px;top:${py.toFixed(1)}px;opacity:${op}" data-vec-pin="${idx}"><div class="rt-pin-daybadge${m.selected ? ' is-selected' : ''}" style="--pin-c:${m.color}">${m.num}</div></div>`;
   } else {
    pinsHtml += `<div class="rt-vec-pin-pos${topCls}" style="left:${px.toFixed(1)}px;top:${py.toFixed(1)}px;opacity:${op}" data-vec-pin="${idx}"><div class="rt-pin-dot${m.selected ? ' is-selected' : ''}" style="--pin-c:${m.color}">${m.num}</div></div>`;
   }
  });
  if (state.anchor && state.anchor.coords) {
   const [ax, ay] = project(state.anchor.coords[0], state.anchor.coords[1]);
   if (ax > -60 && ax < w + 60 && ay > -30 && ay < h + 30) {
    const cx = Math.max(64, Math.min(w - 64, ax));
    const cy = Math.max(84, Math.min(h - 104, ay));
    pinsHtml += `<div class="rt-vec-anchor-pos" style="left:${cx.toFixed(1)}px;top:${cy.toFixed(1)}px"><div class="rt-route-anchor-pill" style="--pill-c:${state.anchor.color}">${esc(state.anchor.text)}</div></div>`;
   }
  }
  if (state.userDot) {
   const [ux, uy] = project(state.userDot[0], state.userDot[1]);
   pinsHtml += `<div class="rt-vec-pin-pos is-top" style="left:${ux.toFixed(1)}px;top:${uy.toFixed(1)}px"><div class="rt-user-gps-dot" title="Sua localização"></div></div>`;
  }
  pinsEl.innerHTML = pinsHtml;
 };

 let panning = false, panX = 0, panY = 0, startCenterMercX = 0, startCenterMercY = 0, moved = false;
 layer.addEventListener('pointerdown', e => {
  if (e.target.closest('#rt-vec-pop')) return;
  panning = true; moved = false;
  panX = e.clientX; panY = e.clientY;
  const sc = Math.pow(2, state.zoom);
  startCenterMercX = mercX(state.centerLng) * sc;
  startCenterMercY = mercY(state.centerLat) * sc;
  try { layer.setPointerCapture(e.pointerId); } catch (_) {}
 });
 layer.addEventListener('pointermove', e => {
  if (!panning) return;
  const dx = e.clientX - panX;
  const dy = e.clientY - panY;
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
  const sc = Math.pow(2, state.zoom);
  state.centerLng = unmercX((startCenterMercX - dx) / sc);
  state.centerLat = unmercY((startCenterMercY - dy) / sc);
  draw();
 });
 const endPan = e => {
  if (!panning) return;
  panning = false;
  try { layer.releasePointerCapture(e.pointerId); } catch (_) {}
  if (!moved) {
   const pin = e.target.closest('[data-vec-pin]');
   if (pin) {
    const mk = state.markers[Number(pin.dataset.vecPin)];
    if (mk) {
     $('rt-vec-pop-sub').textContent = mk.sub;
     $('rt-vec-pop-title').textContent = mk.title;
     popEl.classList.remove('is-hidden');
     if (mk.onClick) mk.onClick();
     return;
    }
   }
   const lnEl = e.target.closest('[data-vec-line]');
   if (lnEl) {
    const ln = state.lines[Number(lnEl.dataset.vecLine)];
    if (ln && ln.onClick) ln.onClick();
   }
  }
 };
 layer.addEventListener('pointerup', endPan);
 layer.addEventListener('pointercancel', endPan);
 layer.addEventListener('wheel', e => {
  e.preventDefault();
  const dz = e.deltaY < 0 ? 0.5 : -0.5;
  state.zoom = Math.max(4, Math.min(17, state.zoom + dz));
  draw();
 }, { passive: false });

 return {
  isVector: true,
  fitBounds(coords, botPad = 240) {
   if (!coords || !coords.length) return;
   const w = Math.max(240, container.clientWidth || 390);
   const h = Math.max(260, container.clientHeight || 600);
   const usableW = Math.max(120, w - 92);
   const usableH = Math.max(110, h - botPad - 98);
   let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
   for (const [la, ln] of coords) {
    const mx = mercX(ln), my = mercY(la);
    if (mx < minX) minX = mx; if (mx > maxX) maxX = mx;
    if (my < minY) minY = my; if (my > maxY) maxY = my;
   }
   const spanX = Math.max(0.004, maxX - minX);
   const spanY = Math.max(0.004, maxY - minY);
   const zx = Math.log2(usableW / spanX);
   const zy = Math.log2(usableH / spanY);
   state.zoom = Math.max(5.2, Math.min(15.2, Math.min(zx, zy) - 0.15));
   const sc = Math.pow(2, state.zoom);
   const midX = (minX + maxX) / 2;
   const midY = (minY + maxY) / 2;
   const shiftPx = (botPad - 76) / 2;
   state.centerLng = unmercX(midX);
   state.centerLat = unmercY(midY + shiftPx / sc);
   draw();
  },
  setView(coord, z = 14, botPad = 240) {
   state.zoom = z;
   const sc = Math.pow(2, state.zoom);
   const shiftPx = (botPad - 76) / 2;
   state.centerLng = coord[1];
   state.centerLat = unmercY(mercY(coord[0]) + shiftPx / sc);
   draw();
  },
  setData(lines, markers, anchor, userDot) {
   state.lines = lines;
   state.markers = markers;
   state.anchor = anchor;
   state.userDot = userDot;
   draw();
  },
  showPopup(sub, title) {
   $('rt-vec-pop-sub').textContent = sub;
   $('rt-vec-pop-title').textContent = title;
   popEl.classList.remove('is-hidden');
  },
  invalidateSize() { draw(); },
  remove() { container.innerHTML = ''; }
 };
}

function getBoundsCoords(diasList) {
 const all = [];
 diasList.forEach(d => {
  const rd = getDayRouteData(d.dia);
  rd.stops.forEach(s => all.push(s.coords));
 });
 if (mapFilterDia === 'all' && mapBaseFilter !== 'Todas') {
  const center = CITY_URBAN_CENTER[mapBaseFilter];
  if (center) {
   const urban = all.filter(pt => haversineKm(center, pt) <= 20);
   if (urban.length >= 3) return urban;
  }
 }
 if (!all.length) {
  diasList.forEach(d => getDayRouteData(d.dia).geometry.forEach(pt => all.push(pt)));
 }
 return all;
}

function fitActiveMapBounds() {
 const vis = getFilteredMapDias();
 const targetDias = mapFilterDia === 'all' ? vis : vis.filter(d => d.dia === Number(mapFilterDia));
 const coords = getBoundsCoords(targetDias.length ? targetDias : vis);
 if (!coords.length) return;
 const botPad = getMapBottomPadPx();
 if (activeFullMap && !activeFullMap.isVector && window.L) {
  try {
   const b = window.L.latLngBounds(coords);
   activeFullMap.fitBounds(b, {
    paddingTopLeft: [44, 88],
    paddingBottomRight: [44, botPad],
    maxZoom: mapFilterDia === 'all' ? 14 : 15
   });
  } catch (_) {}
 } else if (vecMapCtrl) {
  vecMapCtrl.fitBounds(coords, botPad);
 }
}

function focusCoords(coord, z = 14) {
 const botPad = getMapBottomPadPx();
 if (activeFullMap && !activeFullMap.isVector && window.L) {
  try {
   activeFullMap.setView(coord, z);
   activeFullMap.panBy([0, Math.round(botPad * 0.25)]);
  } catch (_) {}
 } else if (vecMapCtrl) {
  vecMapCtrl.setView(coord, z, botPad);
 }
}

function focusMapStop(diaNum, stopIdx) {
 const rd = getDayRouteData(diaNum);
 const stop = rd.stops[stopIdx];
 if (!stop || !stop.coords) return;
 focusCoords(stop.coords, 14.5);
 renderMapCanvas({ skipFit: true });
 const sub = `D${diaNum} · Parada #${stop.num}${stop.h ? ' · ' + stop.h : ''}`;
 if (activeFullMap && !activeFullMap.isVector && activeFullMap._stopMarkers && activeFullMap._stopMarkers[`${diaNum}-${stopIdx}`]) {
  try { activeFullMap._stopMarkers[`${diaNum}-${stopIdx}`].openPopup(); } catch (_) {}
 } else if (vecMapCtrl) {
  vecMapCtrl.showPopup(sub, stop.label);
 }
}

async function renderMapCanvas(opts = {}) {
 const canvas = $('rt-map-canvas');
 if (!canvas) return;
 const isWashi = document.documentElement.getAttribute('data-theme') === 'washi';
 const vis = getFilteredMapDias();
 const isOverview = mapFilterDia === 'all';
 const isCityOverview = isOverview && mapBaseFilter !== 'Todas';
 const activeDia = isOverview ? (mapHighlightDia || vis[0]?.dia || null) : Number(mapFilterDia);

 const activeDayRd = activeDia ? getDayRouteData(activeDia) : null;
 const anchorPill = activeDayRd ? {
  coords: getRouteMidpoint(activeDayRd, isOverview ? mapBaseFilter : null),
  color: getDayRouteColor(activeDia, isOverview),
  text: `D${activeDia} · ${formatKmPt(activeDayRd.distanceKm)}`
 } : null;

 const useLeaflet = await ensureLeafletLoaded();
 if (activeScreen !== 'roteiro' || routeViewMode !== 'map') return;

 if (useLeaflet && window.L) {
  if (vecMapCtrl) { vecMapCtrl.remove(); vecMapCtrl = null; }
  if (!activeFullMap || activeFullMap.isVector) {
   canvas.innerHTML = '';
   const map = window.L.map(canvas, { zoomControl: false, attributionControl: false });
   activeFullMap = map;
   activeFullMap._layersGroup = window.L.layerGroup().addTo(map);
  }
  if (!activeFullMap._tileLayer) {
   const esri = window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 });
   let esriErrs = 0;
   esri.on('tileerror', () => {
    esriErrs++;
    if (esriErrs === 3 && !activeFullMap._triedOsm) {
     activeFullMap._triedOsm = true;
     activeFullMap.removeLayer(esri);
     const osm = window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 });
     let osmErrs = 0;
     osm.on('tileerror', () => {
      osmErrs++;
      if (osmErrs === 3 && !activeFullMap._triedGsi) {
       activeFullMap._triedGsi = true;
       activeFullMap.removeLayer(osm);
       const gsi = window.L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png', { maxZoom: 18 });
       activeFullMap._tileLayer = gsi;
       gsi.addTo(activeFullMap);
      }
     });
     activeFullMap._tileLayer = osm;
     osm.addTo(activeFullMap);
    }
   });
   activeFullMap._tileLayer = esri;
   esri.addTo(activeFullMap);
  }

  const grp = activeFullMap._layersGroup;
  grp.clearLayers();
  activeFullMap._stopMarkers = {};

  if (isOverview) {
   vis.forEach(d => {
    const rd = getDayRouteData(d.dia);
    const col = getDayRouteColor(d.dia, true);
    const isAct = activeDia ? activeDia === d.dia : false;
    const op = activeDia ? (isAct ? 0.96 : 0.34) : 0.88;
    const wt = isAct ? 4.5 : 3;
    const selectDayFn = () => {
     mapHighlightDia = d.dia;
     setSelectedDia(d.dia, { render: false, keepMapFilter: true });
     updateHeader('roteiro');
     renderMapSheetOnly();
     renderMapCanvas({ skipFit: true });
    };
    rd.segments.forEach(sg => {
     if (!sg.coords || sg.coords.length < 2) return;
     const poly = window.L.polyline(sg.coords, {
      color: col,
      weight: sg.dashed ? 2 : wt,
      opacity: sg.dashed ? (isAct ? 0.55 : 0.18) : op,
      dashArray: sg.dashed ? '6 8' : null
     });
     poly.on('click', selectDayFn);
     poly.addTo(grp);
     if (isAct && !sg.dashed) poly.bringToFront();
    });
    if (isCityOverview) {
     const pinCoords = getDisplayPinCoords(rd.stops);
     const pinOp = activeDia ? (isAct ? 1 : 0.42) : 0.92;
     rd.stops.forEach((s, idx) => {
      const sel = isAct && mapSelectedStop === idx;
      const ic = window.L.divIcon({
       className: '',
       html: `<div class="rt-pin-dot${sel ? ' is-selected' : ''}" style="--pin-c:${col};opacity:${pinOp}">${s.num}</div>`,
       iconSize: [24, 24],
       iconAnchor: [12, 12]
      });
      const mk = window.L.marker(pinCoords[idx], { icon: ic, zIndexOffset: isAct ? 400 : 0 }).addTo(grp);
      mk.bindPopup(`<b>D${d.dia} · ${s.num}. ${esc(s.label)}</b><br><small>${esc(s.h || '')} · ${esc(s.fullTitle)}</small>`);
      mk.on('click', selectDayFn);
      activeFullMap._stopMarkers[`${d.dia}-${idx}`] = mk;
     });
    } else if (rd.stops[0]) {
     const pinOp = activeDia ? (isAct ? 1 : 0.45) : 1;
     const ic = window.L.divIcon({
      className: '',
      html: `<div class="rt-pin-daybadge${isAct ? ' is-selected' : ''}" style="--pin-c:${col};opacity:${pinOp}">D${d.dia}</div>`,
      iconSize: [34, 24],
      iconAnchor: [17, 12]
     });
     const mk = window.L.marker(rd.stops[0].coords, { icon: ic, zIndexOffset: isAct ? 400 : 0 }).addTo(grp);
     mk.on('click', selectDayFn);
    }
   });
  } else {
   const dn = Number(mapFilterDia);
   const rd = getDayRouteData(dn);
   const col = getDayRouteColor(dn, false);
   rd.segments.forEach(sg => {
    if (!sg.coords || sg.coords.length < 2) return;
    window.L.polyline(sg.coords, {
     color: col,
     weight: sg.dashed ? 2.5 : 4.5,
     opacity: sg.dashed ? 0.55 : 0.96,
     dashArray: sg.dashed ? '6 8' : null
    }).addTo(grp);
   });
   const pinCoords = getDisplayPinCoords(rd.stops);
   rd.stops.forEach((s, idx) => {
    const sel = mapSelectedStop === idx;
    const ic = window.L.divIcon({
     className: '',
     html: `<div class="rt-pin-dot${sel ? ' is-selected' : ''}" style="--pin-c:${col}">${s.num}</div>`,
     iconSize: [24, 24],
     iconAnchor: [12, 12]
    });
    const mk = window.L.marker(pinCoords[idx], { icon: ic, zIndexOffset: sel ? 500 : 100 }).addTo(grp);
    mk.bindPopup(`<b>${s.num}. ${esc(s.label)}</b><br><small>${esc(s.h || '')} · ${esc(s.fullTitle)}</small>`);
    mk.on('click', () => {
     mapSelectedStop = idx;
     renderMapSheetOnly();
    });
    activeFullMap._stopMarkers[`${dn}-${idx}`] = mk;
   });
  }

  if (anchorPill && anchorPill.coords) {
   const aIc = window.L.divIcon({
    className: '',
    html: `<div class="rt-route-anchor-pill" style="--pill-c:${anchorPill.color}">${esc(anchorPill.text)}</div>`,
    iconSize: [110, 24],
    iconAnchor: [55, 12]
   });
   window.L.marker(anchorPill.coords, { icon: aIc, interactive: false, zIndexOffset: 700 }).addTo(grp);
  }

  if (Array.isArray(E.customTracks) && E.customTracks.length) {
   E.customTracks.forEach(tr => {
    const col = tr.color || '#0EA5E9';
    (tr.segments || []).forEach(seg => {
     if (!Array.isArray(seg) || seg.length < 2) return;
     window.L.polyline(seg, { color: col, weight: 3.5, opacity: 0.9, dashArray: '8 6' }).addTo(grp);
    });
    (tr.points || []).forEach(pt => {
     if (!Array.isArray(pt?.coords) || pt.coords.length !== 2) return;
     const pIc = window.L.divIcon({
      className: '',
      html: `<div class="rt-pin-dot" style="--pin-c:${col}">★</div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11]
     });
     window.L.marker(pt.coords, { icon: pIc, zIndexOffset: 300 }).addTo(grp).bindPopup(`<b>${esc(pt.name || tr.name || 'Ponto')}</b>`);
    });
   });
  }

  if (mapUserGps) {
   const uic = window.L.divIcon({ className: '', html: '<div class="rt-user-gps-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });
   window.L.marker(mapUserGps, { icon: uic, zIndexOffset: 800 }).addTo(grp);
  }
  if (!opts.skipFit) fitActiveMapBounds();
  return;
 }

 // Offline interactive SVG + HTML pin fallback (100% functional without CDN/tiles)
 if (!vecMapCtrl || vecMapCtrl._themeWashi !== isWashi) {
  if (activeFullMap && !activeFullMap.isVector) { try { activeFullMap.remove(); } catch (_) {} }
  activeFullMap = null;
  vecMapCtrl = createOfflineVectorMap(canvas, isWashi);
  vecMapCtrl._themeWashi = isWashi;
 }
 activeFullMap = vecMapCtrl;

 const lines = [];
 const markers = [];
 if (isOverview) {
  vis.forEach(d => {
   const rd = getDayRouteData(d.dia);
   const col = getDayRouteColor(d.dia, true);
   const isAct = activeDia ? activeDia === d.dia : false;
   const onDayTap = () => {
    mapHighlightDia = d.dia;
    setSelectedDia(d.dia, { render: false, keepMapFilter: true });
    updateHeader('roteiro');
    renderMapSheetOnly();
    renderMapCanvas({ skipFit: true });
   };
   rd.segments.forEach(sg => {
    if (!sg.coords || sg.coords.length < 2) return;
    lines.push({
     coords: sg.coords,
     color: col,
     weight: sg.dashed ? 2 : (isAct ? 4.5 : 3),
     opacity: sg.dashed ? (isAct ? 0.55 : 0.18) : (activeDia ? (isAct ? 0.96 : 0.34) : 0.88),
     dash: sg.dashed ? '6 8' : '',
     onClick: onDayTap
    });
   });
   if (isCityOverview) {
    const pinCoords = getDisplayPinCoords(rd.stops);
    const pinOp = activeDia ? (isAct ? 1 : 0.42) : 0.92;
    rd.stops.forEach((s, idx) => {
     markers.push({
      lat: pinCoords[idx][0],
      lng: pinCoords[idx][1],
      num: String(s.num),
      sub: `D${d.dia} · Parada #${s.num}${s.h ? ' · ' + s.h : ''}`,
      title: s.label,
      color: col,
      selected: isAct && mapSelectedStop === idx,
      opacity: pinOp,
      dayBadge: false,
      onClick: onDayTap
     });
    });
   } else if (rd.stops[0]) {
    markers.push({
     lat: rd.stops[0].coords[0],
     lng: rd.stops[0].coords[1],
     num: `D${d.dia}`,
     sub: `Dia ${d.dia} · ${formatKmPt(rd.distanceKm)}`,
     title: d.foco,
     color: col,
     selected: isAct,
     opacity: activeDia ? (isAct ? 1 : 0.45) : 1,
     dayBadge: true,
     onClick: onDayTap
    });
   }
  });
 } else {
  const dn = Number(mapFilterDia);
  const rd = getDayRouteData(dn);
  const col = getDayRouteColor(dn, false);
  rd.segments.forEach(sg => {
   if (!sg.coords || sg.coords.length < 2) return;
   lines.push({
    coords: sg.coords,
    color: col,
    weight: sg.dashed ? 2.5 : 4.5,
    opacity: sg.dashed ? 0.55 : 0.96,
    dash: sg.dashed ? '6 8' : ''
   });
  });
  const pinCoords = getDisplayPinCoords(rd.stops);
  rd.stops.forEach((s, idx) => {
   markers.push({
    lat: pinCoords[idx][0],
    lng: pinCoords[idx][1],
    num: String(s.num),
    sub: `D${dn} · Parada #${s.num}${s.h ? ' · ' + s.h : ''}`,
    title: s.label,
    color: col,
    selected: mapSelectedStop === idx,
    opacity: 1,
    dayBadge: false,
    onClick: () => {
     mapSelectedStop = idx;
     renderMapSheetOnly();
    }
   });
  });
 }
 if (Array.isArray(E.customTracks) && E.customTracks.length) {
  E.customTracks.forEach(tr => {
   const col = tr.color || '#0EA5E9';
   (tr.segments || []).forEach(seg => {
    if (!Array.isArray(seg) || seg.length < 2) return;
    lines.push({ coords: seg, color: col, weight: 3.5, opacity: 0.9, dash: '8 6' });
   });
   (tr.points || []).forEach(pt => {
    if (!Array.isArray(pt?.coords) || pt.coords.length !== 2) return;
    markers.push({
     lat: pt.coords[0], lng: pt.coords[1], num: '★', sub: tr.name || 'Rota importada',
     title: pt.name || tr.name || 'Ponto', color: col, selected: false, opacity: 1, dayBadge: false
    });
   });
  });
 }
 vecMapCtrl.setData(lines, markers, anchorPill, mapUserGps);
 if (!opts.skipFit) fitActiveMapBounds();
}

function renderMapSheetOnly() {
 const vis = getFilteredMapDias();
 const totalStopsAll = vis.reduce((s, d) => s + (d.cron ? d.cron.length : 0), 0);
 const isOverview = mapFilterDia === 'all';
 const activeDia = isOverview ? (mapHighlightDia || vis[0]?.dia || E.rotDia || 1) : Number(mapFilterDia);
 const activeDayObj = DIAS[activeDia - 1] || vis[0] || DIAS[0];

 const heroThumb = $('rt-sheet-hero-thumb');
 if (heroThumb) {
  const realHero = getDayCoverUrl(activeDayObj.dia, activeDayObj.base);
  if (heroThumb.getAttribute('src') !== realHero) heroThumb.src = realHero;
 }

 if ($('rt-sheet-title')) {
  $('rt-sheet-title').textContent = isOverview
   ? (mapBaseFilter === 'Todas' ? 'Japão 2027' : mapBaseFilter)
   : `Dia ${activeDayObj.dia} · ${cleanDayTitle(activeDayObj.foco)}`;
 }

 if ($('rt-sheet-sub')) {
  $('rt-sheet-sub').textContent = isOverview
   ? `${vis.length} dias · ${totalStopsAll} paradas`
   : `${formatKmPt(getDayRouteData(activeDayObj.dia).distanceKm)} · ${activeDayObj.cron.length} paradas`;
 }

 const basesEl = $('rt-sheet-bases');
 if (basesEl) {
  const baseNames = ['Todas', 'Tóquio', 'Quioto', 'Osaka'];
  basesEl.innerHTML = baseNames.map(b =>
   `<button type="button" class="rt-base-pill${mapBaseFilter === b ? ' active' : ''}" role="tab" aria-selected="${mapBaseFilter === b}" data-map-base="${b}">${b}</button>`
  ).join('');
 }

 const chipsEl = $('rt-sheet-chips');
 if (chipsEl) {
  chipsEl.innerHTML =
   `<button type="button" class="rt-day-chip${isOverview ? ' active' : ''}" role="tab" aria-selected="${isOverview}" data-map-chip="all">Visão Geral</button>` +
   vis.map(d => {
    const act = !isOverview && Number(mapFilterDia) === d.dia;
    return `<button type="button" class="rt-day-chip${act ? ' active' : ''}" role="tab" aria-selected="${act}" data-map-chip="${d.dia}">D${d.dia}</button>`;
   }).join('');
 }

 const bodyEl = $('rt-sheet-body');
 if (bodyEl) {
  const sameMode = bodyEl.dataset.mode === (isOverview ? 'ov' : 'day');
  const prevScroll = sameMode ? bodyEl.scrollTop : 0;
  bodyEl.dataset.mode = isOverview ? 'ov' : 'day';
  if (isOverview) {
   bodyEl.innerHTML = vis.map(d => {
    const rd = getDayRouteData(d.dia);
    const col = getDayRouteColor(d.dia, true);
    const hl = mapHighlightDia === d.dia;
    const dayPhotos = getDayLocalPhotos(d.dia);
    const extra = Math.max(0, (d.cron || []).length - dayPhotos.length);
    const cityFallback = getCityFallbackBg(d.base);
    const thumbsHtml = dayPhotos.map((p, idx) => {
     const c = (d.cron || [])[idx];
     const ico = svgIcon(c ? inferStopCatIcon(c) : 'pin', 'ui-ico-sm');
     return `<div class="rt-ov-thumb" title="${esc(p.label)}"><img class="rt-ov-thumb-bg" src="${cityFallback}" alt=""><span class="rt-ov-thumb-scrim">${ico}</span><img class="rt-ov-thumb-photo" src="${esc(p.src)}" alt="${esc(p.label)}" loading="lazy" decoding="async" onerror="this.remove()"></div>`;
    }).join('') + (extra > 0 ? `<div class="rt-ov-thumb-more">+${extra}</div>` : '');
    return `<button type="button" class="rt-ov-card${hl ? ' is-highlighted' : ''}" style="--hl-c:${col}" data-map-ov-dia="${d.dia}">
     <div class="rt-ov-top">
      <div class="rt-ov-left">
       <span class="rt-ov-daypill" style="background:${col}">Dia ${d.dia}</span>
       <span class="rt-ov-title">${esc(d.foco)}</span>
      </div>
      <span class="rt-ov-meta">${formatKmPt(rd.distanceKm)} · ${(d.cron || []).length} paradas</span>
     </div>
     <div class="rt-ov-thumbs">${thumbsHtml}</div>
    </button>`;
   }).join('');
  } else {
   const d = activeDayObj;
   const rd = getDayRouteData(d.dia);
   const col = getDayRouteColor(d.dia, false);
   bodyEl.innerHTML = rd.stops.map((s, idx) => `
     <button type="button" class="rt-stop-row${mapSelectedStop === idx ? ' active' : ''}" style="--stop-c:${col}" data-map-stop="${idx}">
      <span class="rt-stop-num" style="--stop-c:${col}">${s.num}</span>
      <span class="rt-stop-copy">
       <small>${esc(s.h || 'Parada')} · ${esc(d.base)}</small>
       <b>${esc(s.label)}</b>
      </span>
      ${svgIcon('chevronRight', 'ui-ico-sm')}
     </button>`).join('');
  }
  bodyEl.scrollTop = prevScroll;
 }

 const actEl = $('rt-sheet-actions');
 if (actEl) {
  const targetDay = activeDayObj;
  const gmapsUrl = buildDayFullRouteUrl(targetDay) || 'https://www.google.com/maps/';
  const _selCoords = (mapSelectedStop && Array.isArray(mapSelectedStop.coords)) ? mapSelectedStop.coords : ((targetDay.cron && targetDay.cron[0] && targetDay.cron[0].coords) || null);
  const _selLabel = encodeURIComponent((mapSelectedStop && mapSelectedStop.name) || targetDay.foco || targetDay.base || 'Japão');
  const geoHref = _selCoords ? `geo:${_selCoords[0]},${_selCoords[1]}?q=${_selCoords[0]},${_selCoords[1]}(${_selLabel})` : '';
  actEl.innerHTML = `
   <a class="rt-sheet-gmaps" href="${esc(gmapsUrl)}" target="_blank" rel="noopener noreferrer">${svgIcon('externalLink', 'ui-ico-sm')}<span>Google Maps</span></a>
   ${geoHref ? `<a class="rt-sheet-daybtn" href="${esc(geoHref)}" aria-label="Abrir coordenadas no GPS nativo offline">${svgIcon('pin', 'ui-ico-sm')}<span>GPS</span></a>` : ''}
   <button type="button" class="rt-sheet-daybtn" id="btn-sheet-open-day">${svgIcon('doc', 'ui-ico-sm')}<span>Ficha</span></button>`;
 }
 if (activeScreen === 'roteiro' && routeViewMode === 'map') updateHeader('roteiro');
}

async function renderInteractiveMap(opts = {}) {
 buildInteractiveMapShell();
 syncMapScreenState(true);
 await loadRoutesJson();
 if (activeScreen !== 'roteiro' || routeViewMode !== 'map') return;
 renderMapSheetOnly();
 await renderMapCanvas(opts);
 const visIds = getFilteredMapDias().map(d => d.dia);
 hydrateOsrmRoutesForDays(visIds);
}


window.__resetActiveFullMap = function () {
 if (activeFullMap && !activeFullMap.isVector) {
  try { activeFullMap.remove(); } catch (_) {}
  activeFullMap = null;
 }
};
window.__invalidateActiveFullMap = function () {
 if (activeFullMap) { try { activeFullMap.invalidateSize(); } catch (_) {} }
};
window.__mapLoaded = true;
