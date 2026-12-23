// @ts-check
window['__APP_VERSION'] = 'v68';

// Orçamento terrestre reconciliado dinamicamente via DIAS (Teto R$ 20.000)
let routeViewMode = 'day';
let mapFilterDia = 'all';
let mapHighlightDia = null;
let mapBaseFilter = 'Todas';
let mapBaseUserPicked = false;
let mapSnapState = 'half';
let mapSelectedStop = null;
let mapUserGps = null;
let showCompletedSteps = false;

let ORCAMENTO_META_BRL = 20000;
let ORCAMENTO = DIAS.reduce((s, d) => s + Number(d.food || 0) + Number(d.transp || 0) + Number(d.ingressos || 0) + Number(d.hotelYen || 0) + Number(d.compras || 0), 0);
let ORCAMENTO_COMPRAS = DIAS.reduce((s, d) => s + Number(d.compras || 0), 0);
const getOrcamentoTetoYen = () => Math.floor(ORCAMENTO_META_BRL / (TAXA || 0.0370));
const TRIP = {
 schemaVersion: 66,
 titulo: 'Japão 2027',
 timezone: 'Asia/Tokyo',
 inicio: '2027-10-24',
 fim: '2027-11-13',
 orcamento: ORCAMENTO,
 orcamentoCompras: ORCAMENTO_COMPRAS,
 orcamentoMetaBrl: ORCAMENTO_META_BRL
};
const SCREENS = ['hoje', 'roteiro', 'gastos', 'checklist', 'info'];
const CITY_CODE = {'Tóquio': 'TYO', 'Quioto': 'KYO', 'Osaka': 'OSA', 'Voo': 'KIX'};
const CITY_JP = {'Tóquio': '東京', 'Quioto': '京都', 'Osaka': '大阪', 'Voo': '関西'};
const RISK_LBL = {baixo: 'Leve', medio: 'Moderado', alto: 'Intenso'};
const RISK_SCORE = {baixo: 1, medio: 2, alto: 3};
const URG_RANK = {critica: 0, alta: 1, media: 2, baixa: 3};
const CAT_LABEL = {alimentacao: 'Alimentação', transporte: 'Transporte', compras: 'Compras', ingresso: 'Ingresso', hospedagem: 'Hospedagem', outro: 'Outro'};
let START_DATE = new Date(2027, 9, 24, 0, 0, 0, 0);
let START_DAY_UTC = Date.UTC(2027, 9, 24);
let END_DAY_UTC = Date.UTC(2027, 10, 13);

let TAXA = 0.0370;
let TAXA_SOURCE = 'referência inicial';
let TAXA_UPDATED = '';
let activeScreen = 'hoje';
let toastTimer = null;
const firedReminders = new Set();

const E = {
 gastos: [], ck: {}, customCk: [], customTracks: [],
 met: 'suica', mmet: 'suica', emet: 'suica',
 suicaSaldo: 0, suicaLastNote: 'Sem recarga registrada',
 diaV: 1, rotDia: 1, allHist: false,
 histCatF: 'Todas', histMetF: 'Todos', histOnlyDay: false,
 ckCat: 'Todos', cityF: 'Todos', roteiroResF: false, search: '',
 showDetail: false, cronCheck: {}, resStatus: {}, dayNotes: {},
 dadosTab: 'reservas', infoTab: 'todos',
 fxManual: false, fxRate: 0.0370, fxUpdatedAt: '', wx: {}
};


// ===== LAZY MODULE LOADER + PREFETCH (FASE 1 MODULAR V67) =====
const LAZY_MODULES = {
 screens: './modules/screens-extra.js',
 map: './modules/map-engine.js',
 dados: './modules/dados-sync.js',
 search: './modules/search-qa.js',
 meals: './modules/meals-catalog.js'
};
const _lazyModPromises = new Map();
const _prefetchedMods = new Set();
function ensureModule(name) {
 if (_lazyModPromises.has(name)) return _lazyModPromises.get(name);
 const path = LAZY_MODULES[name];
 if (!path) return Promise.reject(new Error('Unknown module: ' + name));
 const ver = encodeURIComponent(String(window['__APP_VERSION'] || 'v68').replace(/^v/, ''));
 const p = new Promise((resolve, reject) => {
  const s = document.createElement('script');
  s.src = `${path}?v=${ver}`;
  s.async = true;
  s.onload = () => resolve(true);
  s.onerror = () => { _lazyModPromises.delete(name); s.remove(); reject(new Error('Failed to load ' + name)); };
  document.head.appendChild(s);
 });
 _lazyModPromises.set(name, p);
 return p;
}
function prefetchModule(name) {
 if (_lazyModPromises.has(name) || _prefetchedMods.has(name)) return;
 if (navigator.connection && navigator.connection.saveData) return;
 const path = LAZY_MODULES[name];
 if (!path) return;
 _prefetchedMods.add(name);
 const ver = encodeURIComponent(String(window['__APP_VERSION'] || 'v68').replace(/^v/, ''));
 const lnk = document.createElement('link');
 lnk.rel = 'prefetch';
 lnk.as = 'script';
 lnk.href = `${path}?v=${ver}`;
 document.head.appendChild(lnk);
}

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>'"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'}[c]));
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const yenOnly = v => '¥\u202F' + Math.round(Number(v || 0)).toLocaleString('pt-BR');
const brl = v => 'R$\u202F' + (Number(v || 0) * TAXA).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const y = v => `${brl(v)} · ${yenOnly(v)}`;
const moneyDualHTML = v => `<span class="money-brl-primary">${brl(v)}</span> <span class="money-yen-secondary">(${yenOnly(v)})</span>`;

function svgIcon(name, cls = 'ui-ico') {
 const paths = {
  meal: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>',
  train: '<rect x="4" y="3" width="16" height="16" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><circle cx="8" cy="15" r="1"/><circle cx="16" cy="15" r="1"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  hotel: '<path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3z"/><path d="M18 18h3v3h-3z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
  phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
  health: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  rain: '<path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',
  refresh: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  trend: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
  chevronRight: '<polyline points="9 18 15 12 9 6"/>',
  arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  footprints: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
  crosshair: '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
  compass: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  externalLink: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  wallet: '<path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/><path d="M16 12h5"/>',
  checklist: '<rect x="4" y="3" width="16" height="18" rx="2"/><polyline points="9 11 11 13 15 9"/><line x1="9" y1="17" x2="15" y2="17"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  undo: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  mapPin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>'
 };
 return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.box}</svg>`;
}

const CAT_ICON_NAME = {alimentacao: 'meal', transporte: 'train', compras: 'bag', ingresso: 'ticket', hospedagem: 'hotel', outro: 'box'};
const PIN_SVG = '<svg class="map-pin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';

function showToast(msg) {
 const el = $('toast');
 if (!el) return;
 el.textContent = msg;
 el.classList.add('show');
 clearTimeout(toastTimer);
 toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function copyTextOffline(txt, okMsg = 'Copiado') {
 const val = String(txt || '');
 if (!val) return;
 const fallback = () => {
  try {
   const ta = document.createElement('textarea');
   ta.value = val;
   ta.setAttribute('readonly', '');
   ta.style.position = 'fixed';
   ta.style.opacity = '0';
   document.body.appendChild(ta);
   ta.select();
   ta.setSelectionRange(0, val.length);
   document.execCommand('copy');
   ta.remove();
   showToast(okMsg);
  } catch (_) { showToast(val); }
 };
 if (navigator.clipboard && navigator.clipboard.writeText) {
  navigator.clipboard.writeText(val).then(() => showToast(okMsg)).catch(fallback);
 } else fallback();
}

function setFieldError(inputId, errId, msg) {
 const inp = $(inputId), err = $(errId);
 if (inp) {
  inp.classList.toggle('is-invalid', Boolean(msg));
  inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
 }
 if (err) {
  err.textContent = msg || '';
  err.classList.toggle('is-hidden', !msg);
 }
}

function updateLiveBrlPreview(inputId, previewId) {
 const inp = $(inputId), out = $(previewId);
 if (!inp || !out) return;
 const v = parseFloat(inp.value);
 out.textContent = (Number.isFinite(v) && v > 0) ? `≈ ${brl(v)} (câmbio ${TAXA.toFixed(4)})` : '';
}

// ===== OFFLINE PHOTO & VOUCHER VAULT (IndexedDB v2) =====
const PHOTO_DB_NAME = 'tabi_japao2027_photos';
const PHOTO_STORE = 'photos';
const OVERRIDE_STORE = 'trip_overrides';
let photoViewerCurrentId = null;
let _photoViewerScopeList = [];

function openPhotoDB() {
 return new Promise((resolve, reject) => {
  if (!('indexedDB' in window)) { reject(new Error('no idb')); return; }
  const req = indexedDB.open(PHOTO_DB_NAME, 2);
  req.onupgradeneeded = () => {
   const db = req.result;
   if (!db.objectStoreNames.contains(PHOTO_STORE)) {
    const st = db.createObjectStore(PHOTO_STORE, {keyPath: 'id'});
    st.createIndex('scope', 'scope', {unique: false});
   }
   if (!db.objectStoreNames.contains(OVERRIDE_STORE)) {
    db.createObjectStore(OVERRIDE_STORE, {keyPath: 'id'});
   }
  };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
 });
}
async function idbSaveTripOverrides(payload) {
 try {
  const db = await openPhotoDB();
  await new Promise((resolve, reject) => {
   const tx = db.transaction(OVERRIDE_STORE, 'readwrite');
   tx.objectStore(OVERRIDE_STORE).put({id: 'active', payload, updatedAt: new Date().toISOString()});
   tx.oncomplete = resolve;
   tx.onerror = () => reject(tx.error);
  });
 } catch (_) {}
}
async function idbLoadTripOverrides() {
 try {
  const db = await openPhotoDB();
  return await new Promise((resolve, reject) => {
   const tx = db.transaction(OVERRIDE_STORE, 'readonly');
   const req = tx.objectStore(OVERRIDE_STORE).get('active');
   req.onsuccess = () => resolve(req.result?.payload || null);
   req.onerror = () => reject(req.error);
  });
 } catch (_) { return null; }
}
async function idbClearTripOverrides() {
 try {
  const db = await openPhotoDB();
  await new Promise((resolve, reject) => {
   const tx = db.transaction(OVERRIDE_STORE, 'readwrite');
   tx.objectStore(OVERRIDE_STORE).delete('active');
   tx.oncomplete = resolve;
   tx.onerror = () => reject(tx.error);
  });
 } catch (_) {}
}
async function idbGetPhotos(scope) {
 try {
  const db = await openPhotoDB();
  return await new Promise((resolve, reject) => {
   const tx = db.transaction(PHOTO_STORE, 'readonly');
   const idx = tx.objectStore(PHOTO_STORE).index('scope');
   const req = idx.getAll(scope);
   req.onsuccess = () => resolve(req.result || []);
   req.onerror = () => reject(req.error);
  });
 } catch (_) { return []; }
}
async function idbSavePhoto(scope, label, dataUrl) {
 const db = await openPhotoDB();
 const item = {id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 6), scope, label: String(label || 'Foto').trim(), dataUrl, createdAt: new Date().toISOString()};
 await new Promise((resolve, reject) => {
  const tx = db.transaction(PHOTO_STORE, 'readwrite');
  tx.objectStore(PHOTO_STORE).put(item);
  tx.oncomplete = resolve;
  tx.onerror = () => reject(tx.error);
 });
 return item;
}
async function idbDeletePhoto(id) {
 const db = await openPhotoDB();
 await new Promise((resolve, reject) => {
  const tx = db.transaction(PHOTO_STORE, 'readwrite');
  tx.objectStore(PHOTO_STORE).delete(id);
  tx.oncomplete = resolve;
  tx.onerror = () => reject(tx.error);
 });
}
async function idbClearAllPhotos() {
 try {
  const db = await openPhotoDB();
  await new Promise((resolve, reject) => {
   const tx = db.transaction(PHOTO_STORE, 'readwrite');
   tx.objectStore(PHOTO_STORE).clear();
   tx.oncomplete = resolve;
   tx.onerror = () => reject(tx.error);
  });
 } catch (_) {}
}
async function compressImageFile(file, maxDim = 1400, quality = 0.82) {
 // Fast path: createImageBitmap + OffscreenCanvas (non-blocking decode)
 if (typeof createImageBitmap === 'function' && typeof OffscreenCanvas === 'function') {
  try {
   const bmp = await createImageBitmap(file);
   let w = bmp.width, h = bmp.height;
   if (w > maxDim || h > maxDim) {
    if (w >= h) { h = Math.round(h * maxDim / w); w = maxDim; }
    else { w = Math.round(w * maxDim / h); h = maxDim; }
   }
   const oc = new OffscreenCanvas(w, h);
   const ctx = oc.getContext('2d');
   if (ctx) {
    ctx.drawImage(bmp, 0, 0, w, h);
    if (typeof bmp.close === 'function') bmp.close();
    const blob = await oc.convertToBlob({type: 'image/jpeg', quality});
    return await new Promise((resolve, reject) => {
     const fr = new FileReader();
     fr.onload = () => resolve(String(fr.result || ''));
     fr.onerror = reject;
     fr.readAsDataURL(blob);
    });
   }
   if (typeof bmp.close === 'function') bmp.close();
  } catch (_) {}
 }
 return new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = reject;
  reader.onload = () => {
   const img = new Image();
   img.onerror = () => resolve(String(reader.result || ''));
   img.onload = () => {
    let w = img.width, h = img.height;
    if (w > maxDim || h > maxDim) {
     if (w >= h) { h = Math.round(h * maxDim / w); w = maxDim; }
     else { w = Math.round(w * maxDim / h); h = maxDim; }
    }
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    resolve(c.toDataURL('image/jpeg', quality));
   };
   img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
 });
}
async function renderPhotoGridInto(containerId, scope) {
 const box = $(containerId);
 if (!box) return;
 const list = await idbGetPhotos(scope);
 if (!list.length) {
  box.innerHTML = '<p style="font-size:0.82rem;color:var(--text3);margin-top:8px">Nenhuma imagem salva offline neste bloco.</p>';
  return;
 }
 box.innerHTML = `<div class="vault-grid">${list.map(p => `<button type="button" class="vault-thumb" data-open-photo="${esc(p.id)}" data-photo-scope="${esc(scope)}"><img src="${p.dataUrl}" alt="${esc(p.label)}"><span class="vault-thumb-lbl">${esc(p.label)}</span></button>`).join('')}</div>`;
 box.onclick = async e => {
  const b = e.target.closest('[data-open-photo]');
  if (!b) return;
  const photos = await idbGetPhotos(b.dataset.photoScope);
  _photoViewerScopeList = photos;
  const found = photos.find(x => x.id === b.dataset.openPhoto);
  if (!found) return;
  photoViewerCurrentId = {id: found.id, containerId, scope: b.dataset.photoScope};
  $('pv-title').textContent = found.label;
  $('photo-viewer-img').src = found.dataUrl;
  $('btn-pv-delete').classList.remove('is-hidden');
  const isDayScope = /^dia-(\d+)$/.test(b.dataset.photoScope || '');
  $('btn-pv-set-cover').classList.toggle('is-hidden', !isDayScope);
  if (isDayScope) {
   const dn = Number(b.dataset.photoScope.slice(4));
   const isCur = E.dayCovers && E.dayCovers[String(dn)] === found.id;
   $('btn-pv-set-cover').textContent = isCur ? `Capa ativa do D${dn} (remover)` : `Usar como capa do D${dn}`;
  }
  setModalOpen('photo-viewer-modal', true);
 };
}

// ===== CROSS-TAB SYNC (BroadcastChannel) =====
const _syncTabId = Math.random().toString(36).slice(2, 10);
const _syncChannel = (() => {
 try { return typeof BroadcastChannel === 'function' ? new BroadcastChannel('tabi-japao2027-sync') : null; }
 catch (_) { return null; }
})();
function broadcastSyncEvent(kind) {
 if (!_syncChannel) return;
 try { _syncChannel.postMessage({kind, sender: _syncTabId, at: Date.now()}); } catch (_) {}
}

function save(opts = {}) {
 try {
  const prev = localStorage.getItem('j27');
  if (prev) {
   try {
    const p = JSON.parse(prev);
    if (p && typeof p === 'object') localStorage.setItem('j27.recovery', JSON.stringify({savedAt: new Date().toISOString(), state: p}));
   } catch (_) {}
  }
  localStorage.setItem('j27', JSON.stringify(E));
  if (!opts.silentSync) broadcastSyncEvent('state');
 } catch (err) {
  showToast('Não foi possível salvar localmente. Exporte um backup.');
 }
}

function load() {
 try {
  const raw = localStorage.getItem('j27');
  if (!raw) return;
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object') return;
  if (Array.isArray(parsed.gastos)) {
   E.gastos = parsed.gastos.filter(g => g && Number(g.v) > 0).map(g => ({
    id: String(g.id || Date.now()),
    v: Number(g.v),
    cat: String(g.cat || 'outro'),
    desc: String(g.desc || ''),
    met: ['cartao', 'suica', 'dinheiro'].includes(g.met) ? g.met : 'dinheiro',
    dia: Math.max(1, Math.min(Math.max(21, DIAS.length), Number(g.dia) || 1)),
    hora: typeof g.hora === 'string' ? g.hora : ''
   }));
  }
  if (Number.isFinite(Number(parsed.suicaSaldo))) E.suicaSaldo = Math.max(0, Math.round(Number(parsed.suicaSaldo)));
  if (typeof parsed.suicaLastNote === 'string' && parsed.suicaLastNote.trim()) E.suicaLastNote = parsed.suicaLastNote.trim();
  if (parsed.ck && typeof parsed.ck === 'object') E.ck = parsed.ck;
  if (Array.isArray(parsed.customCk)) {
   E.customCk = parsed.customCk.filter(x => x && typeof x.item === 'string' && x.item.trim()).map(x => ({
    item: String(x.item).trim(),
    cat: String(x.cat || 'Documentos'),
    pri: String(x.pri || 'Essencial'),
    qtd: String(x.qtd || '1 un'),
    ico: String(x.ico || 'doc'),
    momento: String(x.momento || 'Mala despachada (antes do voo)'),
    desc: String(x.desc || ''),
    custom: true
   }));
  }
  if (Array.isArray(parsed.customTracks)) {
   E.customTracks = parsed.customTracks.filter(tr => tr && typeof tr === 'object' && Array.isArray(tr.segments));
  }
  if (parsed.cronCheck && typeof parsed.cronCheck === 'object') E.cronCheck = parsed.cronCheck;
  if (parsed.resStatus && typeof parsed.resStatus === 'object') E.resStatus = parsed.resStatus;
  if (parsed.dayNotes && typeof parsed.dayNotes === 'object') E.dayNotes = parsed.dayNotes;
  if (parsed.dayCovers && typeof parsed.dayCovers === 'object') E.dayCovers = parsed.dayCovers;
  if (parsed.wx && typeof parsed.wx === 'object') E.wx = parsed.wx;
  if (typeof parsed.dadosTab === 'string') E.dadosTab = parsed.dadosTab;
  if (typeof parsed.infoTab === 'string') E.infoTab = parsed.infoTab;
  if (parsed.gxScope === 'dia' || parsed.gxScope === 'viagem') E.gxScope = parsed.gxScope;
  if (parsed.theme === 'washi' || parsed.theme === 'sumi') E.theme = parsed.theme;
  const savedDia = Number(parsed.diaV || parsed.rotDia);
  const maxDia = Math.max(21, DIAS.length);
  if (Number.isInteger(savedDia) && savedDia >= 1 && savedDia <= maxDia) { E.diaV = savedDia; E.rotDia = savedDia; }
  E.fxManual = Boolean(parsed.fxManual);
  E.fxUpdatedAt = typeof parsed.fxUpdatedAt === 'string' ? parsed.fxUpdatedAt : '';
  const rate = Number(parsed.fxRate);
  if (Number.isFinite(rate) && rate > 0 && rate < 2) {
   E.fxRate = rate; TAXA = rate; TAXA_UPDATED = E.fxUpdatedAt;
   TAXA_SOURCE = E.fxManual ? 'manual salvo' : 'cache offline';
  }
  const usdR = Number(parsed.fxUsdRate);
  if (Number.isFinite(usdR) && usdR > 0 && usdR < 1) E.fxUsdRate = usdR;
 } catch (_) {
  try {
   const rec = JSON.parse(localStorage.getItem('j27.recovery') || 'null');
   if (rec && rec.state && typeof rec.state === 'object') {
    localStorage.setItem('j27', JSON.stringify(rec.state));
    Object.assign(E, rec.state);
   }
  } catch (__) { showToast('Dados locais corrompidos. Importe um backup.'); }
 }
}

function setSelectedDia(diaNum, opts = {}) {
 const maxDia = Math.max(1, DIAS.length || 21);
 const n = Math.max(1, Math.min(maxDia, Number(diaNum) || 1));
 E.diaV = n;
 E.rotDia = n;
 if (!opts.keepMapFilter && routeViewMode === 'map' && activeScreen === 'roteiro') {
  const dSel = DIAS[n - 1];
  if (dSel) mapBaseFilter = dSel.base === 'Voo' ? 'Osaka' : dSel.base;
  mapFilterDia = n;
  mapHighlightDia = n;
  mapSelectedStop = null;
 }
 if ($('gdia')) $('gdia').value = String(n);
 if (opts.persist !== false) save();
 if (opts.render !== false) {
  const doRender = () => {
   if (activeScreen === 'hoje') renderHoje();
   else if (activeScreen === 'roteiro') renderRoteiro();
   else if (activeScreen === 'gastos') renderGastos();
   else updateHeader(activeScreen);
  };
  const lowPower = document.documentElement.classList.contains('low-power-mode') || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (typeof document.startViewTransition === 'function' && !lowPower && routeViewMode !== 'map') {
   try { document.startViewTransition(doRender); } catch (_) { doRender(); }
  } else {
   doRender();
  }
 }
}

function getTokyoNow() {
 try {
  const qs = new URLSearchParams(window.location.search || '');
  const raw = qs.get('agora');
  if (raw) {
   const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
   if (m) return {yr: +m[1], mo: +m[2], da: +m[3], hr: +m[4], mi: +m[5], totalMin: +m[4] * 60 + (+m[5]), utcDayMs: Date.UTC(+m[1], +m[2] - 1, +m[3]), simulated: true};
  }
 } catch (_) {}
 try {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(new Date());
  const gp = t => Number(parts.find(p => p.type === t)?.value || 0);
  const yr = gp('year'), mo = gp('month'), da = gp('day'), hr = gp('hour'), mi = gp('minute');
  return {yr, mo, da, hr, mi, totalMin: hr * 60 + mi, utcDayMs: Date.UTC(yr, mo - 1, da), simulated: false};
 } catch (_) {
  const d9 = new Date(Date.now() + 9 * 3600000);
  return {yr: d9.getUTCFullYear(), mo: d9.getUTCMonth() + 1, da: d9.getUTCDate(), hr: d9.getUTCHours(), mi: d9.getUTCMinutes(), totalMin: d9.getUTCHours() * 60 + d9.getUTCMinutes(), utcDayMs: Date.UTC(d9.getUTCFullYear(), d9.getUTCMonth(), d9.getUTCDate()), simulated: false};
 }
}

function getTripPhase() {
 const t = getTokyoNow();
 if (t.utcDayMs < START_DAY_UTC) return 'before';
 if (t.utcDayMs > END_DAY_UTC) return 'after';
 return 'during';
}

function getDia() {
 const t = getTokyoNow();
 const d = Math.floor((t.utcDayMs - START_DAY_UTC) / 86400000) + 1;
 return Math.max(1, Math.min(21, d));
}

function parseStepMin(hStr) {
 const m = String(hStr || '').match(/^(\d{1,2}):(\d{2})/);
 return m ? (Number(m[1]) * 60 + Number(m[2])) : -1;
}

function formatDiaDate(diaNum) {
 const dt = new Date(START_DATE.getTime() + (diaNum - 1) * 86400000);
 const diasSem = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
 return `${diasSem[dt.getDay()]}, ${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function sumDiaTotal(d) { return d.food + d.transp + d.ingressos + d.hotelYen + d.compras; }
function sumDiaVar(d) { return d.food + d.transp + d.ingressos + d.compras; }
function sumGastos(list = E.gastos) { return list.reduce((s, g) => s + Number(g.v || 0), 0); }
function getTargetLogastoDia() { return E.diaV || getDia(); }

function getTransitLineMeta(txt) {
 const s = norm(txt || '');
 if (s.includes('shinkansen')) return {name: 'Shinkansen', color: '#2563EB', code: 'JR'};
 if (s.includes("n'ex") || s.includes('narita express')) return {name: "JR N'EX", color: '#E11D48', code: 'NE'};
 if (s.includes('skyaccess') || s.includes('access express') || s.includes('skyliner')) return {name: 'Keisei / Access', color: '#1D4ED8', code: 'KS'};
 if (s.includes('special rapid') || s.includes('shin-kaisoku')) return {name: 'JR Special Rapid', color: '#2563EB', code: 'JR'};
 if (s.includes('yamanote')) return {name: 'JR Yamanote', color: '#00AA44', code: 'JY'};
 if (s.includes('chuo')) return {name: 'JR Chuo', color: '#F15A22', code: 'JC'};
 if (s.includes('sobu')) return {name: 'JR Sobu', color: '#EAB308', code: 'JB'};
 if (s.includes('keiyo')) return {name: 'JR Keiyo', color: '#C9252D', code: 'JE'};
 if (s.includes('shonan')) return {name: 'Shonan-Shinjuku', color: '#F15A22', code: 'JS'};
 if (s.includes('ginza line') || s.includes('linha ginza')) return {name: 'Ginza Line', color: '#FF9500', code: 'G'};
 if (s.includes('marunouchi')) return {name: 'Marunouchi Line', color: '#E60012', code: 'M'};
 if (s.includes('yokosuka')) return {name: 'JR Yokosuka', color: '#0068B7', code: 'JO'};
 if (s.includes('karasuma')) return {name: 'Karasuma Line', color: '#1AA179', code: 'K'};
 if (s.includes('midosuji')) return {name: 'Midosuji Line', color: '#E5171F', code: 'M'};
 if (s.includes('sagano') || s.includes('san-in')) return {name: 'JR Sagano', color: '#6A5ACD', code: 'E'};
 if (s.includes('kintetsu')) return {name: 'Kintetsu Nara', color: '#DC2626', code: 'A'};
 if (s.includes('nara')) return {name: 'JR Nara', color: '#009E73', code: 'D'};
 if (s.includes('odakyu')) return {name: 'Odakyu Line', color: '#2563EB', code: 'OH'};
 if (s.includes('nankai')) return {name: 'Nankai Line', color: '#0284C7', code: 'NK'};
 if (s.includes('balsa') || s.includes('ferry')) return {name: 'JR Ferry', color: '#0EA5E9', code: 'JR'};
 if (s.includes('onibus') || s.includes('bus')) return {name: 'Ônibus / Bus', color: '#F59E0B', code: 'BUS'};
 return null;
}

function getStepIconName(stepText) {
 const s = norm(stepText || '');
 if (/takkyubin|mala|locker|bagagem|lavanderia/.test(s)) return 'bag';
 if (/trem|metro|jr |linha|line|onibus|bus|shinkansen|skyliner|n'ex|balsa|ferry|enoden|cable car|ropeway/.test(s)) return 'train';
 if (/almoco|jantar|cafe|lanche|ramen|sushi|konbini|sukiya|sushiro|ichiran|houtou|udon|mochi|okonomimura|kushikatsu|cremia|sobremesa/.test(s)) return 'meal';
 if (/check-in|check-out|hotel|dormir/.test(s)) return 'hotel';
 if (/disneyland|disneysea|usj|parque|buda|templo|santuario|pagoda|castelo|museu|torii/.test(s)) return 'ticket';
 return 'info';
}

function cityBadgeHTML(base) {
 const code = CITY_CODE[base] || 'JPN';
 return `<span class="station-badge"><span class="st-code">${code}</span><span class="st-name">${esc(base)}</span></span>`;
}
function riskBadgeHTML(risco) {
 const r = risco || 'baixo';
 const sym = r === 'alto' ? '◆' : (r === 'medio' ? '▲' : '●');
 return `<span class="risk-badge risk-${r}"><span aria-hidden="true">${sym}</span>${RISK_LBL[r] || 'Leve'}</span>`;
}

// Modal accessibility & focus trap
const modalReturnFocus = new WeakMap();
const MODAL_IDS = ['global-search-modal', 'photo-viewer-modal', 'phrase-modal', 'notif-modal', 'suica-modal', 'day-picker-modal', 'dados-modal', 'day-modal', 'gasto-modal', 'edit-gasto-modal', 'add-ck-modal'];
function getOpenModal() {
 for (const id of MODAL_IDS) {
  const el = $(id);
  if (el && el.classList.contains('open')) return el;
 }
 return null;
}
function getFocusable(container) {
 return [...container.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')]
  .filter(el => !el.closest('.is-hidden,[hidden]') && el.getClientRects().length > 0);
}
function setModalOpen(id, open) {
 const el = $(id);
 if (!el) return;
 if (open) {
  if (!el.classList.contains('open')) modalReturnFocus.set(el, document.activeElement);
  el.inert = false;
  el.classList.add('open');
  el.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {
   const initial = el.querySelector('[data-modal-initial],h1[tabindex="-1"],h2[tabindex="-1"],h3[tabindex="-1"],#pm-pt[tabindex="-1"]') || getFocusable(el)[0];
   if (initial && typeof initial.focus === 'function') initial.focus();
  });
 } else {
  el.classList.remove('open');
  el.setAttribute('aria-hidden', 'true');
  el.inert = true;
  const trigger = modalReturnFocus.get(el);
  modalReturnFocus.delete(el);
  if (trigger && trigger.isConnected && typeof trigger.focus === 'function') {
   requestAnimationFrame(() => trigger.focus());
  }
 }
}
document.addEventListener('keydown', e => {
 const modal = getOpenModal();
 if (!modal || e.key !== 'Tab') return;
 const focusables = getFocusable(modal);
 if (!focusables.length) { e.preventDefault(); return; }
 const first = focusables[0], last = focusables[focusables.length - 1];
 if (!modal.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
 else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
 else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}, true);

// FX
function updateFXLabels() {
 const fmt = Number(TAXA).toLocaleString('pt-BR', {minimumFractionDigits: 4, maximumFractionDigits: 4});
 if ($('taxa-display')) $('taxa-display').textContent = fmt;
 if ($('gx-conv-rate-tag')) $('gx-conv-rate-tag').textContent = `1¥ = R$ ${fmt}`;
 if ($('taxa-status')) $('taxa-status').textContent = TAXA_UPDATED && TAXA_SOURCE === 'automático' ? `automático em ${TAXA_UPDATED}` : TAXA_SOURCE;
 updateLiveBrlPreview('gv', 'gv-brl-preview');
 updateLiveBrlPreview('mgv', 'mgv-brl-preview');
 updateLiveBrlPreview('egv', 'egv-brl-preview');
 updateLiveBrlPreview('suica-val', 'suica-brl-preview');
}
function applyFXRate(rate, source, updatedAt = '', notify = false) {
 TAXA = rate; E.fxRate = rate;
 if (updatedAt) E.fxUpdatedAt = updatedAt;
 TAXA_UPDATED = E.fxUpdatedAt || '';
 TAXA_SOURCE = source;
 save();
 updateFXLabels();
 if (activeScreen === 'gastos') renderGastos();
 if (activeScreen === 'hoje') renderHoje();
 if (notify) showToast(`Cotação atualizada (1 JPY = R$ ${rate.toFixed(4)})`);
}
async function fetchAutoFX(force = false) {
 if (E.fxManual && !force) {
  TAXA = Number(E.fxRate) || TAXA;
  TAXA_SOURCE = 'manual salvo';
  updateFXLabels();
  return;
 }
 const sources = [
  async () => {
   const r = await fetch('https://api.frankfurter.app/latest?from=JPY&to=BRL,USD', {cache: 'no-store'});
   if (!r.ok) throw 0;
   const j = await r.json();
   return {brl: Number(j?.rates?.BRL), usd: Number(j?.rates?.USD)};
  },
  async () => {
   const r = await fetch('https://open.er-api.com/v6/latest/JPY', {cache: 'no-store'});
   if (!r.ok) throw 0;
   const j = await r.json();
   return {brl: Number(j?.rates?.BRL), usd: Number(j?.rates?.USD)};
  }
 ];
 for (const fn of sources) {
  try {
   const res = await fn();
   if (Number.isFinite(res.usd) && res.usd > 0 && res.usd < 1) E.fxUsdRate = res.usd;
   if (Number.isFinite(res.brl) && res.brl > 0 && res.brl < 1) {
    E.fxManual = false;
    const stamp = new Date().toLocaleString('pt-BR', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'});
    applyFXRate(res.brl, 'automático', stamp, force);
    return;
   }
  } catch (_) {}
 }
 TAXA_SOURCE = TAXA_UPDATED ? `cache offline (${TAXA_UPDATED})` : 'offline / referência';
 updateFXLabels();
 if (force) showToast('Sem conexão · mantida taxa offline');
}

// 4-State Reservation Statuses (reconciled across Hoje, Roteiro, Dados & Avisos)
const RES_STATUS_ORDER = ['reservar', 'validar', 'confirmado', 'na'];
const RES_STATUS_META = {
 confirmado: {label: 'Confirmado', desc: 'Emitido/salvo offline'},
 reservar: {label: 'A reservar', desc: 'Ação pendente no prazo'},
 validar: {label: 'A validar', desc: 'Depende de clima/janela/regra'},
 na: {label: 'Não aplicável', desc: 'Opcional ou dispensado'}
};
function getResStatus(key, r) {
 const raw = E.resStatus[key];
 if (raw === true || raw === 'confirmado') return 'confirmado';
 if (raw === 'validar' || raw === 'na' || raw === 'reservar') return raw;
 const def = norm(r?.status || '');
 if (def.includes('confirm')) return 'confirmado';
 if (def.includes('validar')) return 'validar';
 if (def.includes('nao aplicavel')) return 'na';
 return 'reservar';
}
function isResResolved(st) { return st === 'confirmado' || st === 'na'; }
function cycleResStatus(key, r) {
 const cur = getResStatus(key, r);
 const next = RES_STATUS_ORDER[(RES_STATUS_ORDER.indexOf(cur) + 1) % RES_STATUS_ORDER.length];
 E.resStatus[key] = next;
 return next;
}

// Metrics & Notifications
function computeSmartMetrics() {
 const phase = getTripPhase();
 const diaAtual = getDia();
 const tot = sumGastos();
 const saldo = ORCAMENTO - tot;
 const comprasGastas = sumGastos(E.gastos.filter(g => g.cat === 'compras'));
 const comprasSaldo = ORCAMENTO_COMPRAS - comprasGastas;
 const dinGasto = sumGastos(E.gastos.filter(g => g.met === 'dinheiro'));
 const maxDiaGasto = E.gastos.reduce((m, g) => Math.max(m, Number(g.dia || 1)), 0);
 const diaRef = phase === 'during' ? diaAtual : Math.max(1, maxDiaGasto);
 const planAcum = DIAS.slice(0, diaRef).reduce((s, d) => s + sumDiaTotal(d), 0);
 const burnRatio = planAcum > 0 ? tot / planAcum : 0;
 const projecao21 = tot > 0 ? Math.round((tot / diaRef) * 21) : 0;
 const prox3Cash = DIAS.slice(diaAtual - 1, Math.min(21, diaAtual + 2)).reduce((s, d) => s + d.dinheiro, 0);

 const preResList = PRE_RESERVAS.map(r => {
  const status = getResStatus(r.key, r);
  return {...r, status, concluida: isResResolved(status)};
 });
 const dayResList = DIAS.flatMap(x => (x.reservas || []).map((r, idx) => {
  const key = `${x.dia}-${idx}`;
  const status = getResStatus(key, r);
  return {...r, key, dia: x.dia, base: x.base, status, concluida: isResResolved(status)};
 }));
 const reservasOrdenadas = [...preResList, ...dayResList]
  .sort((a, b) => Number(a.concluida) - Number(b.concluida) || (URG_RANK[a.urgencia] ?? 9) - (URG_RANK[b.urgencia] ?? 9) || a.dia - b.dia);

 const criticasCount = reservasOrdenadas.filter(r => !r.concluida && r.urgencia === 'critica').length;
 const essenciaisFaltando = getAllCK().filter(c => c.pri === 'Essencial' && !E.ck[c.item]);

 return {phase, diaAtual, diaRef, tot, saldo, comprasGastas, comprasSaldo, dinGasto, planAcum, burnRatio, projecao21, prox3Cash, reservasOrdenadas, criticasCount, essenciaisFaltando};
}

function updateNotifBadge() {
 const m = computeSmartMetrics();
 const badge = $('notif-badge');
 if (!badge) return;
 const pendingRes = m.reservasOrdenadas.filter(r => !r.concluida);
 const urgentCount = m.phase === 'during'
  ? (pendingRes.filter(r => r.dia >= m.diaAtual && r.dia <= m.diaAtual + 3).length || m.criticasCount)
  : m.criticasCount;
 const totalPending = pendingRes.length + (m.phase === 'before' ? m.essenciaisFaltando.length : 0);
 const nb = $('btn-notif');
 if (urgentCount > 0) {
  badge.style.display = 'flex';
  badge.classList.remove('is-dot');
  badge.textContent = urgentCount > 99 ? '99+' : String(urgentCount);
  if (nb) {
   nb.setAttribute('aria-label', `Avisos: ${urgentCount} crítico(s), ${totalPending} pendência(s)`);
   nb.title = `${urgentCount} crítico(s) · ${totalPending} pendência(s)`;
  }
 } else if (totalPending > 0) {
  badge.style.display = 'flex';
  badge.classList.add('is-dot');
  badge.textContent = '';
  if (nb) {
   nb.setAttribute('aria-label', `Avisos: ${totalPending} pendência(s)`);
   nb.title = `${totalPending} pendência(s)`;
  }
 } else {
  badge.style.display = 'none';
  badge.classList.remove('is-dot');
  badge.textContent = '';
  if (nb) { nb.setAttribute('aria-label', 'Central de avisos'); nb.title = 'Tudo em dia'; }
 }
}

function openNotifications() {
 const m = computeSmartMetrics();
 const pendingRes = m.reservasOrdenadas.filter(r => !r.concluida);
 let rows = [];
 const nChev = svgIcon('chevronRight', 'ui-ico-sm');
 const nAlert = svgIcon('alert', 'ui-ico-sm');
 const nInfo = svgIcon('info', 'ui-ico-sm');
 const nCheck = svgIcon('check', 'ui-ico-sm');
 if (m.phase === 'during') {
  const nearRes = pendingRes.filter(r => r.dia >= m.diaAtual && r.dia <= m.diaAtual + 3);
  const restRes = pendingRes.filter(r => !nearRes.includes(r)).slice(0, 3);
  rows = [
   ...nearRes.map(r => `<button type="button" class="notif-row" data-notif-go="reservas"><span class="notif-dot critical">${nAlert}</span><span><b>${esc(r.item)}</b><small>D${r.dia} · ${RES_STATUS_META[r.status].label} · ${esc(r.prazo)}</small></span>${nChev}</button>`),
   ...restRes.map(r => `<button type="button" class="notif-row" data-notif-go="reservas"><span class="notif-dot info">${nInfo}</span><span><b>${esc(r.item)}</b><small>${r.dia > 0 ? `D${r.dia} · ` : ''}${RES_STATUS_META[r.status].label}</small></span>${nChev}</button>`)
  ];
 } else if (m.phase === 'before') {
  const urgent = pendingRes.filter(r => r.urgencia === 'critica' || r.urgencia === 'alta');
  const other = pendingRes.filter(r => !urgent.includes(r)).slice(0, 3);
  rows = [
   ...urgent.map(r => `<button type="button" class="notif-row" data-notif-go="reservas"><span class="notif-dot critical">${nAlert}</span><span><b>${esc(r.item)}</b><small>${r.dia > 0 ? `D${r.dia} · ` : ''}${RES_STATUS_META[r.status].label} · ${esc(r.prazo)}</small></span>${nChev}</button>`),
   ...m.essenciaisFaltando.slice(0, 4).map(c => `<button type="button" class="notif-row" data-notif-go="checklist"><span class="notif-dot warning">${nCheck}</span><span><b>${esc(c.item)}</b><small>Checklist essencial · ${esc(c.cat)}</small></span>${nChev}</button>`),
   ...other.map(r => `<button type="button" class="notif-row" data-notif-go="reservas"><span class="notif-dot info">${nInfo}</span><span><b>${esc(r.item)}</b><small>${r.dia > 0 ? `D${r.dia} · ` : ''}${RES_STATUS_META[r.status].label}</small></span>${nChev}</button>`)
  ];
 }
 const permission = ('Notification' in window) ? Notification.permission : 'unsupported';
 const permTxt = permission === 'granted' ? 'Notificações ativadas' : permission === 'denied' ? 'Bloqueadas no navegador' : permission === 'unsupported' ? 'Sem suporte neste navegador' : 'Ative lembretes locais no aparelho';
 $('notif-modal-body').innerHTML = `
  <div class="sheet-grip" aria-hidden="true"></div>
  <div class="modal-head">
   <h3 id="notif-title" tabindex="-1">Painel de Avisos<span class="noren-jp" aria-hidden="true">通知</span></h3>
   <button type="button" class="modal-close-ico" data-notif-close aria-label="Fechar avisos">${svgIcon('close', 'ui-ico')}</button>
  </div>
  <p class="notif-summary">${rows.length ? `${rows.length} prioridade(s) para a etapa atual.` : 'Nenhuma pendência para esta etapa.'}</p>
  <div class="notif-list">${rows.length ? rows.join('') : '<div class="notif-empty"><b>Tudo resolvido</b><p>Sem reservas urgentes ou itens críticos pendentes.</p></div>'}</div>
  <div class="notif-permission">
   <div><b>Lembretes locais</b><small>${permTxt}</small></div>
   <button type="button" class="notif-permission-btn" data-notif-permission ${permission !== 'default' ? 'disabled' : ''}>${permission === 'granted' ? 'Ativado' : 'Ativar'}</button>
  </div>`;
 setModalOpen('notif-modal', true);
}

// Day Picker Modal (Calendário Visual em Quadrados com Fotos)
function getCityFallbackBg(base) {
 if (base === 'Quioto') return './assets/hero-kyoto.jpg';
 if (base === 'Osaka' || base === 'Voo') return './assets/hero-osaka.jpg';
 return './assets/hero-tokyo.jpg';
}
function getCityEmergencyB64(base) {
 if (base === 'Quioto') return B64_IMAGES.kyoto;
 if (base === 'Osaka' || base === 'Voo') return B64_IMAGES.osaka;
 return B64_IMAGES.tokyo;
}
function openDayPicker() {
 const phases = [
  {title: 'Fase 1 · Tóquio e bate-voltas (24/10 a 01/11)', dias: DIAS.filter(d => d.dia <= 9)},
  {title: 'Fase 2 · Quioto e Nara (02/11 a 07/11)', dias: DIAS.filter(d => d.dia >= 10 && d.dia <= 15)},
  {title: 'Fase 3 · Osaka, USJ e Hiroshima (08/11 a 12/11)', dias: DIAS.filter(d => d.dia >= 16 && d.dia <= 20)},
  {title: 'Fase 4 · Retorno KIX → Brasil (13/11)', dias: DIAS.filter(d => d.dia === 21)}
 ];
 const body = $('day-picker-body');
 body.innerHTML = phases.map(p => `
  <div class="dp-phase-title">${esc(p.title)}</div>
  <div class="dp-grid">${p.dias.map(d => {
   const doneCount = d.cron.filter((_, i) => E.cronCheck[`${d.dia}-${i}`]).length;
   const allDone = doneCount === d.cron.length && d.cron.length > 0;
   const thumbSrc = getDayCoverUrl(d.dia, d.base);
   const fallbackSrc = getCityFallbackBg(d.base);
   return `<button type="button" class="dp-item ${d.dia === E.diaV ? 'active' : ''}" data-pick-dia="${d.dia}">
    <img class="dp-bg" data-dp-photo="${d.dia}" src="${esc(thumbSrc)}" data-fallback="${esc(fallbackSrc)}" alt="" loading="lazy" decoding="async">
    <div class="dp-item-top"><span class="dp-cal-badge" style="white-space:nowrap">D${String(d.dia).padStart(2, '0')} · ${formatDiaDate(d.dia).slice(5)}</span>${allDone ? svgIcon('check', 'ui-ico-sm') : ''}</div>
    <div class="dp-item-sub">${esc(d.foco)}</div>
   </button>`;
  }).join('')}</div>`).join('');
 setModalOpen('day-picker-modal', true);

 const markDpLoaded = img => img.closest('.dp-item')?.classList.add('loaded');
 body.querySelectorAll('img.dp-bg').forEach(im => {
  im.onload = () => markDpLoaded(im);
  im.onerror = () => {
   const fb = im.dataset.fallback;
   if (fb && im.src !== fb) im.src = fb;
   markDpLoaded(im);
  };
  if (im.complete && im.naturalWidth > 0) markDpLoaded(im);
 });
}

function updateHeader(screenId = activeScreen) {
 const names = {hoje: 'Hoje', roteiro: 'Roteiro', gastos: 'Gastos', checklist: 'Checklist', info: 'Úteis'};
 $('hdr-title').textContent = names[screenId] || 'Japão 2027';
 const hp = $('hdr-prev'), hn = $('hdr-next');
 const d = DIAS[E.diaV - 1] || DIAS[0];
 const showDayArrows = screenId === 'hoje' || screenId === 'gastos' || (screenId === 'roteiro' && routeViewMode !== 'map');
 if (hp && hn) {
  hp.hidden = !showDayArrows;
  hn.hidden = !showDayArrows;
  hp.disabled = E.diaV <= 1;
  hn.disabled = E.diaV >= 21;
 }
 const dtHdr = rtDate(d.dia);
 const wdRaw = RT_WD[dtHdr.getDay()] || '';
 const wdTitle = wdRaw ? wdRaw[0] + wdRaw.slice(1).toLowerCase() : '';
 const dateCompact = `${wdTitle}, ${dtHdr.getDate()} ${RT_MN_SHORT[dtHdr.getMonth()].toLowerCase()}`;
 if (screenId === 'hoje') $('hdr-sub').textContent = `Dia ${String(d.dia).padStart(2, '0')} · ${dateCompact}`;
 else if (screenId === 'roteiro') {
  if (routeViewMode === 'map') {
   $('hdr-sub').textContent = mapFilterDia === 'all'
    ? `Mapa · ${(typeof getFilteredMapDias === 'function' ? getFilteredMapDias().length : DIAS.length)} dias`
    : `Mapa · Dia ${String(Number(mapFilterDia) || d.dia).padStart(2, '0')}`;
  } else {
   $('hdr-sub').textContent = E.cityF !== 'Todos' ? `Dia ${String(d.dia).padStart(2, '0')} · ${E.cityF}` : `Dia ${String(d.dia).padStart(2, '0')} · ${dateCompact}`;
  }
 } else if (screenId === 'gastos') $('hdr-sub').textContent = `Saldo: ${brl(ORCAMENTO - sumGastos())}`;
 else if (screenId === 'info') $('hdr-sub').textContent = 'SOS, frases e hotéis';
 else if (screenId === 'checklist') $('hdr-sub').textContent = 'Preparativos e malas';
 const hf = $('hdr-trip-fill');
 if (hf) {
  const phaseColor = d.base === 'Tóquio' ? '#C44941' : (d.base === 'Quioto' ? '#D4A359' : (d.base === 'Osaka' ? '#5C73D6' : '#34D399'));
  hf.style.width = `${Math.round((E.diaV / 21) * 100)}%`;
  hf.style.background = phaseColor;
 }
}

function syncHash(screenId) {
 try {
  if (!/^https?:$/i.test(window.location.protocol)) return;
  const h = screenId === 'hoje' ? `#dia-${E.diaV}` : `#${screenId}`;
  if (window.location.hash !== h) history.replaceState(null, '', h);
 } catch (_) {}
}

function applyHashRoute() {
 const h = String(window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
 const mDay = h.match(/^dia-(\d{1,2})$/);
 if (mDay) {
  setSelectedDia(Number(mDay[1]), {render: false});
  goTo('hoje', false);
  return true;
 }
 if (h === 'resumo') { goTo('hoje', false); return true; }
 if (SCREENS.includes(h)) { goTo(h, false); return true; }
 return false;
}

function goTo(id, pushHash = true) {
 const normId = id === 'resumo' ? 'hoje' : id;
 const target = SCREENS.includes(normId) ? normId : 'hoje';
 activeScreen = target;
 document.querySelectorAll('.screen details[open]').forEach(el => { el.open = false; });
 $('btn-app-close-fab')?.classList.add('is-hidden');
 document.querySelectorAll('.screen').forEach(s => {
  const active = s.id === `s-${target}`;
  s.classList.toggle('active', active);
  s.setAttribute('aria-hidden', String(!active));
 });
 // Mantém o DOM leve desmontando listas e mapa de abas inativas
 if (target !== 'roteiro') {
  if (typeof syncMapScreenState === 'function') syncMapScreenState(false);
  if ($('roteiro-body')) $('roteiro-body').innerHTML = '';
 }
 if (target !== 'checklist' && $('ck-list')) $('ck-list').innerHTML = '';
 if (target !== 'info' && $('info-guias')) $('info-guias').innerHTML = '';

 document.querySelectorAll('#nav .nb').forEach(btn => {
  const isAct = btn.dataset.screen === target;
  btn.classList.toggle('active', isAct);
  btn.setAttribute('aria-selected', String(isAct));
  btn.setAttribute('tabindex', isAct ? '0' : '-1');
  if (isAct) btn.setAttribute('aria-current', 'page');
  else btn.removeAttribute('aria-current');
 });
 if (target === 'hoje') renderHoje();
 if (target === 'roteiro') renderRoteiro();
 if (target === 'gastos') { if ($('gdia')) $('gdia').value = String(E.diaV); renderGastos(); }
 if (target === 'checklist') renderCK();
 if (target === 'info') {
  if (!guiasLoaded && $('info-guias')) $('info-guias').innerHTML = '<div class="card" style="margin:12px 14px;text-align:center;color:var(--text3)">Carregando guias offline…</div>';
  ensureGuiasLoaded().then(() => { if (activeScreen === 'info') renderGuias(); });
 }
 updateHeader(target);
 if (pushHash) syncHash(target);
}

// Weather & Clock
const RT_COORD = {'Tóquio': [35.68, 139.69], 'Quioto': [35.01, 135.77], 'Osaka': [34.69, 135.50], 'Voo': [35.68, 139.69]};
const RT_WD = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const RT_WD_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const RT_MN = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const RT_MN_SHORT = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
const RT_PASSOS = {1: [16000, 11], 2: [16000, 11], 3: [20000, 14], 4: [15000, 10], 5: [20000, 14], 6: [14000, 10], 7: [17000, 12], 8: [7000, 5], 9: [15000, 10], 10: [8000, 5.5], 11: [19000, 13], 12: [9000, 6.5], 13: [16000, 11], 14: [15000, 10.5], 15: [13000, 9], 16: [7000, 5], 17: [20000, 14], 18: [14000, 9.5], 19: [18000, 12.5], 20: [13000, 9], 21: [7000, 5]};
const rtDate = dia => new Date(START_DATE.getTime() + (dia - 1) * 86400000);
const rtIc = (d, c = '') => `<svg class="rt-ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
function wxDesc(c) { return c <= 1 ? 'Céu limpo' : c <= 3 ? 'Parc. nublado' : c <= 48 ? 'Neblina' : c <= 67 ? 'Chuva' : c <= 77 ? 'Neve' : c <= 82 ? 'Pancadas' : 'Tempestade'; }
function wxIcon(code) {
 if (code <= 1) return rtIc('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 'wx');
 if (code >= 51) return rtIc('<path d="M18 14H7a4 4 0 1 1 .9-7.9A5.5 5.5 0 0 1 18 7a3.5 3.5 0 0 1 0 7z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>', 'wx');
 return rtIc('<path d="M18 18H7a4 4 0 1 1 .9-7.9A5.5 5.5 0 0 1 18 11a3.5 3.5 0 0 1 0 7z"/>', 'wx');
}
function paintHjWx(dia) {
 if (E.diaV !== dia) return;
 const w = (E.wx || {})[dia], t = $('hj-wx-t'), sb = $('hj-wx-s'), ic = $('hj-wx-ic');
 if (!w || !t) return;
 t.textContent = `${w.max}°C`; if (sb) sb.textContent = wxDesc(w.code); if (ic) ic.innerHTML = wxIcon(w.code);
}
function paintWx(w) {
 const el = $('rt-wx'); if (!el || !w) return;
 el.innerHTML = `${wxIcon(w.code)}<b>${w.max}°C</b><small>mín ${w.min}° · ${w.pr >= 1 ? Math.round(w.pr) + ' mm' : 'sem chuva'}</small>`;
}
async function loadWx(d, force = false) {
 E.wx = E.wx || {};
 const c = E.wx[d.dia];
 if (c) { paintWx(c); paintHjWx(d.dia); }
 const needCloudUpgrade = (d.dia === 6 || d.dia === 9) && c && !Number.isFinite(c.cloud);
 if (c && !force && !needCloudUpgrade) return;
 if (!c && $('rt-wx')) $('rt-wx').innerHTML = '<small>Buscando clima…</small>';
 try {
  const [la, lo] = (d.dia === 6 ? [35.23, 139.03] : d.dia === 9 ? [35.50, 138.76] : (RT_COORD[d.base] || RT_COORD['Tóquio']));
  const dt = rtDate(d.dia), ahead = (dt - Date.now()) / 864e5;
  const iso = yr => `${yr}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const q = `latitude=${la}&longitude=${lo}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,cloud_cover_mean&timezone=Asia%2FTokyo`;
  let url;
  if (ahead <= 14 && ahead >= -1) { const i = iso(dt.getFullYear()); url = `https://api.open-meteo.com/v1/forecast?${q}&start_date=${i}&end_date=${i}`; }
  else { let yr = dt.getFullYear() - 1; if (new Date(iso(yr)) > Date.now() - 7 * 864e5) yr--; const i = iso(yr); url = `https://archive-api.open-meteo.com/v1/archive?${q}&start_date=${i}&end_date=${i}`; }
  const r = await fetch(url); const j = await r.json(); const dq = j.daily;
  const rawCloud = dq.cloud_cover_mean?.[0];
  const fallbackCloud = dq.weathercode[0] <= 1 ? 15 : (dq.weathercode[0] <= 3 ? 45 : 85);
  const w = {code: dq.weathercode[0], max: Math.round(dq.temperature_2m_max[0]), min: Math.round(dq.temperature_2m_min[0]), pr: dq.precipitation_sum[0] || 0, cloud: Number.isFinite(rawCloud) ? Math.round(rawCloud) : fallbackCloud};
  E.wx[d.dia] = w; save(); paintHjWx(d.dia);
  if (E.rotDia === d.dia) paintWx(w);
 } catch (_) { if (!c && $('rt-wx') && E.rotDia === d.dia) $('rt-wx').innerHTML = '<small>Clima offline</small>'; }
}
function applyTheme(theme) {
 const t = theme === 'washi' ? 'washi' : 'sumi';
 E.theme = t;
 if (t === 'washi') document.documentElement.setAttribute('data-theme', 'washi');
 else document.documentElement.removeAttribute('data-theme');
 const meta = document.querySelector('meta[name="theme-color"]');
 if (meta) meta.setAttribute('content', t === 'washi' ? '#FAF9F6' : '#0B1016');
 const lbl = $('theme-kanji-lbl');
 if (lbl) lbl.textContent = t === 'washi' ? '墨' : '和';
 const btn = $('btn-theme-toggle');
 if (btn) btn.title = t === 'washi' ? 'Mudar para Sumi (escuro)' : 'Mudar para Washi (claro)';
}

function getMetroRingHTML(lm, extra = '') {
 if (!lm) return '';
 const n = (lm.name || '') + ' ' + extra;
 const code = /yamanote/i.test(n) ? 'JY' : /ginza/i.test(n) ? 'G' : /marunouchi/i.test(n) ? 'M' : /chuo/i.test(n) ? 'JC' : /keiyo/i.test(n) ? 'JE' : /asakusa/i.test(n) ? 'A' : /shinkansen/i.test(n) ? 'SH' : /n'ex|narita/i.test(n) ? 'NE' : /skyliner|keisei/i.test(n) ? 'KS' : /nankai/i.test(n) ? 'NK' : /odakyu/i.test(n) ? 'OH' : 'JR';
 return `<span class="metro-ring" style="--ring-c:${lm.color}" aria-hidden="true">${code}</span>`;
}

function formatJapaneseYenRead(v) {
 const n = Math.round(Number(v) || 0);
 if (n < 100) return null;
 const man = Math.floor(n / 10000);
 const remMan = n % 10000;
 const sen = Math.floor(remMan / 1000);
 const hyaku = Math.floor((remMan % 1000) / 100);
 const romNum = ['', 'ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyuu'];
 const kParts = [], rParts = [];
 if (man > 0) { kParts.push(`${man}万`); rParts.push(man < 10 ? `${romNum[man]}man` : `${man} man`); }
 if (sen > 0) {
  kParts.push(sen === 1 ? '千' : `${sen}千`);
  rParts.push(sen === 1 ? 'sen' : sen === 3 ? 'sanzen' : sen === 8 ? 'hassen' : `${romNum[sen]}sen`);
 }
 if (hyaku > 0) {
  kParts.push(hyaku === 1 ? '百' : `${hyaku}百`);
  rParts.push(hyaku === 1 ? 'hyaku' : hyaku === 3 ? 'sanbyaku' : hyaku === 6 ? 'roppyaku' : hyaku === 8 ? 'happyaku' : `${romNum[hyaku]}hyaku`);
 }
 if (!kParts.length) return null;
 return {kanji: kParts.join('') + '円', romaji: rParts.join(' ') + ' en'};
}

function updateConvJpRead(v) {
 const el = $('conv-jp-read');
 const tf = $('conv-taxfree-read');
 const n = Math.round(Number(v) || 0);
 if (el) {
  const r = formatJapaneseYenRead(n);
  if (!r) { el.classList.add('is-hidden'); el.innerHTML = ''; }
  else { el.classList.remove('is-hidden'); el.innerHTML = `<b>${esc(r.kanji)}</b><span>${esc(r.romaji)}</span>`; }
 }
 if (tf) {
  if (n <= 0) { tf.classList.add('is-hidden'); tf.innerHTML = ''; }
  else if (n >= 5000) {
   const ref10 = Math.round(n - n / 1.10);
   tf.className = 'conv-taxfree-read ok';
   tf.innerHTML = `<b>✓ Elegível ao Tax-Free (mín. ¥ 5.000 sem imposto · ~¥ 5.500 c/ 10%)</b><br>Reembolso est. pós-KIX: <span class="mono">10% ≈ ${yenOnly(ref10)}</span>. <span style="color:var(--text3)">Recibo único, sem saco lacrado: não consuma nenhum item da nota no Japão.</span>`;
  } else {
   tf.className = 'conv-taxfree-read';
   tf.innerHTML = `Faltam <b class="mono">${yenOnly(5000 - n)}</b> para ¥ 5.000 (mínimo sem imposto por loja/dia; ~¥ 5.500 c/ 10%).`;
  }
 }
}


// Curated local WebP itinerary photos (100% offline-first; cached via SW MEDIA_CACHE)
const DAY_LOCAL_PHOTOS = {
 1: [
  {"src": "./images/01-Toquio/D01_Toquio_Chegada-Ginza-leve_ACERVO.webp", "label": "Chegada + Ginza leve", "source": "Acervo · 1/3"},
  {"src": "./images/01-Toquio/D01_Toquio_Access-Express-Higashi-Ginza_ACERVO.webp", "label": "Access Express → Higashi-Ginza", "source": "Acervo · 2/3"},
  {"src": "./images/01-Toquio/D01_Toquio_Beco-gastronomico-em-Ginza_ACERVO.webp", "label": "Beco gastronômico em Ginza", "source": "Acervo · 3/3"}
 ],
 2: [
  {"src": "./images/01-Toquio/D02_Toquio_Shibuya-Harajuku-Pokemon_ACERVO.webp", "label": "Shibuya + Harajuku & Pokémon", "source": "Acervo · 1/3"},
  {"src": "./images/01-Toquio/D02_Toquio_Santuario-Meiji-Jingu_ACERVO.webp", "label": "Santuário Meiji Jingu", "source": "Acervo · 2/3"},
  {"src": "./images/01-Toquio/D02_Toquio_Harajuku-Takeshita-Street_ACERVO.webp", "label": "Harajuku & Takeshita Street", "source": "Acervo · 3/3"}
 ],
 3: [
  {"src": "./images/01-Toquio/D03_Toquio_Tokyo-Disneyland_ACERVO.webp", "label": "Tokyo Disneyland", "source": "Acervo · 1/2"},
  {"src": "./images/01-Toquio/D03_Toquio_Parada-eletrica-noturna_ACERVO.webp", "label": "Parada elétrica noturna", "source": "Acervo · 2/2"}
 ],
 4: [
  {"src": "./images/01-Toquio/D04_Toquio_Asakusa-Akihabara_ACERVO.webp", "label": "Asakusa + Akihabara", "source": "Acervo · 1/3"},
  {"src": "./images/01-Toquio/D04_Toquio_Akihabara-Electric-Town_ACERVO.webp", "label": "Akihabara Electric Town", "source": "Acervo · 2/3"},
  {"src": "./images/01-Toquio/D04_Toquio_Tonkotsu-Ramen-artesanal_ACERVO.webp", "label": "Tonkotsu Ramen artesanal", "source": "Acervo · 3/3"}
 ],
 5: [
  {"src": "./images/01-Toquio/D05_Toquio_Tokyo-DisneySea_ACERVO.webp", "label": "Tokyo DisneySea", "source": "Acervo · 1/2"},
  {"src": "./images/01-Toquio/D05_Toquio_Show-noturno-nas-aguas_ACERVO.webp", "label": "Show noturno nas águas", "source": "Acervo · 2/2"}
 ],
 6: [
  {"src": "./images/01-Toquio/D06_Toquio_Hakone-Bloco-Clima_ACERVO.webp", "label": "Hakone · Bloco Clima", "source": "Acervo · 1/2"},
  {"src": "./images/01-Toquio/D06_Toquio_Teleferico-sobre-Owakudani_ACERVO.webp", "label": "Teleférico sobre Owakudani", "source": "Acervo · 2/2"}
 ],
 7: [
  {"src": "./images/01-Toquio/D07_Toquio_Kamakura-Bloco-Clima_ACERVO.webp", "label": "Kamakura · Bloco Clima", "source": "Acervo · 1/2"},
  {"src": "./images/01-Toquio/D07_Toquio_Trem-Enoden-na-costa-de-Shonan_ACERVO.webp", "label": "Trem Enoden na costa de Shonan", "source": "Acervo · 2/2"}
 ],
 8: [
  {"src": "./images/01-Toquio/D08_Toquio_Respiro-Shinjuku-Takkyubin_ACERVO.webp", "label": "Respiro + Shinjuku & Takkyubin", "source": "Acervo · 1/2"},
  {"src": "./images/01-Toquio/D08_Toquio_Jardim-Shinjuku-Gyoen_ACERVO.webp", "label": "Jardim Shinjuku Gyoen", "source": "Acervo · 2/2"}
 ],
 9: [
  {"src": "./images/01-Toquio/D09_Toquio_Kawaguchiko-Chureito-Pagoda_ACERVO.webp", "label": "Kawaguchiko + Chureito Pagoda", "source": "Acervo · 1/2"},
  {"src": "./images/01-Toquio/D09_Toquio_Margem-do-Lago-Kawaguchiko_ACERVO.webp", "label": "Margem do Lago Kawaguchiko", "source": "Acervo · 2/2"}
 ],
 10: [
  {"src": "./images/02-Quioto/D10_Quioto_Shinkansen-Quioto-teamLab-Gion_ACERVO.webp", "label": "Shinkansen → Quioto + teamLab & Gion", "source": "Acervo · 1/3"},
  {"src": "./images/02-Quioto/D10_Quioto_Tokaido-Shinkansen-rumo-a-Quioto_ACERVO.webp", "label": "Tokaido Shinkansen rumo a Quioto", "source": "Acervo · 2/3"},
  {"src": "./images/02-Quioto/D10_Quioto_Arte-imersiva-em-Quioto_ACERVO.webp", "label": "Arte imersiva em Quioto", "source": "Acervo · 3/3"}
 ],
 11: [
  {"src": "./images/02-Quioto/D11_Quioto_Fushimi-Inari-Nishiki-To-ji-Noite_ACERVO.webp", "label": "Fushimi Inari + Nishiki + To-ji Noite", "source": "Acervo · 1/3"},
  {"src": "./images/02-Quioto/D11_Quioto_Iluminacao-Noturna-Templo-To-ji_ACERVO.webp", "label": "Iluminação Noturna · Templo To-ji", "source": "Acervo · 2/3"},
  {"src": "./images/02-Quioto/D11_Quioto_Nishiki-Market_ACERVO.webp", "label": "Nishiki Market", "source": "Acervo · 3/3"}
 ],
 12: [
  {"src": "./images/02-Quioto/D12_Quioto_Ginkaku-ji-Philosopher-s-Path-Nanzen-ji_ACERVO.webp", "label": "Ginkaku-ji + Philosopher’s Path + Nanzen-ji", "source": "Acervo · 1/3"},
  {"src": "./images/02-Quioto/D12_Quioto_Ginkaku-ji-Jardim-de-Areia_ACERVO.webp", "label": "Ginkaku-ji & Jardim de Areia", "source": "Acervo · 2/3"},
  {"src": "./images/02-Quioto/D12_Quioto_Aqueduto-de-tijolos-de-Nanzen-ji_ACERVO.webp", "label": "Aqueduto de tijolos de Nanzen-ji", "source": "Acervo · 3/3"}
 ],
 13: [
  {"src": "./images/02-Quioto/D13_Quioto_Arashiyama-Kinkaku-ji-Ryoan-ji_ACERVO.webp", "label": "Arashiyama + Kinkaku-ji + Ryoan-ji", "source": "Acervo · 1/3"},
  {"src": "./images/02-Quioto/D13_Quioto_Bambuzal-de-Arashiyama_ACERVO.webp", "label": "Bambuzal de Arashiyama", "source": "Acervo · 2/3"},
  {"src": "./images/02-Quioto/D13_Quioto_Jardim-Zen-Ryoan-ji_ACERVO.webp", "label": "Jardim Zen Ryoan-ji", "source": "Acervo · 3/3"}
 ],
 14: [
  {"src": "./images/02-Quioto/D14_Quioto_Nara-Bate-volta_ACERVO.webp", "label": "Nara · Bate-volta", "source": "Acervo · 1/2"},
  {"src": "./images/02-Quioto/D14_Quioto_Lanternas-de-pedra-de-Kasuga-Taisha_ACERVO.webp", "label": "Lanternas de pedra de Kasuga Taisha", "source": "Acervo · 2/2"}
 ],
 15: [
  {"src": "./images/02-Quioto/D15_Quioto_Kiyomizu-dera-Higashiyama-Kodai-ji-Noite_ACERVO.webp", "label": "Kiyomizu-dera + Higashiyama & Kodai-ji Noite", "source": "Acervo · 1/3"},
  {"src": "./images/02-Quioto/D15_Quioto_Terraco-de-Kiyomizu-dera-ao-por-do-sol_ACERVO.webp", "label": "Terraço de Kiyomizu-dera ao pôr do sol", "source": "Acervo · 2/3"},
  {"src": "./images/02-Quioto/D15_Quioto_Ladeiras-de-Sannenzaka-Ninenzaka_ACERVO.webp", "label": "Ladeiras de Sannenzaka & Ninenzaka", "source": "Acervo · 3/3"}
 ],
 16: [
  {"src": "./images/03-Osaka/D16_Osaka_Quioto-Osaka-Namba-Dotonbori_ACERVO.webp", "label": "Quioto → Osaka + Namba & Dotonbori", "source": "Acervo · 1/2"},
  {"src": "./images/03-Osaka/D16_Osaka_Beco-Hozenji-Yokocho_ACERVO.webp", "label": "Beco Hozenji Yokocho", "source": "Acervo · 2/2"}
 ],
 17: [
  {"src": "./images/03-Osaka/D17_Osaka_Universal-Studios-Japan-USJ_ACERVO.webp", "label": "Universal Studios Japan (USJ)", "source": "Acervo · 1/2"},
  {"src": "./images/03-Osaka/D17_Osaka_Mundo-colorido-de-jogos-em-Osaka_ACERVO.webp", "label": "Mundo colorido de jogos em Osaka", "source": "Acervo · 2/2"}
 ],
 18: [
  {"src": "./images/03-Osaka/D18_Osaka_Okonomiyaki-na-chapa-em-Dotonbori_ACERVO.webp", "label": "Okonomiyaki na chapa em Dotonbori · Recuperação", "source": "Acervo · 1/2"},
  {"src": "./images/03-Osaka/D20_Osaka_Kushikatsu-despedida-em-Osaka_ACERVO.webp", "label": "Kushikatsu & Namba / Shinsaibashi", "source": "Acervo · 2/2"}
 ],
 19: [
  {"src": "./images/03-Osaka/D19_Osaka_Hiroshima-Miyajima-Momijidani_ACERVO.webp", "label": "Hiroshima + Miyajima & Momijidani", "source": "Acervo · 1/3"},
  {"src": "./images/03-Osaka/D19_Osaka_Vale-de-bordos-em-Momijidani-Park_ACERVO.webp", "label": "Vale de bordos em Momijidani Park", "source": "Acervo · 2/3"},
  {"src": "./images/03-Osaka/D19_Osaka_Memorial-da-Paz-de-Hiroshima_ACERVO.webp", "label": "Memorial da Paz de Hiroshima", "source": "Acervo · 3/3"}
 ],
 20: [
  {"src": "./images/03-Osaka/D18_Osaka_Castelo-de-Himeji-Shinsaibashi-Dotonbori_ACERVO.webp", "label": "Castelo de Himeji (no Passe) + Compras Finais", "source": "Acervo · 1/2"},
  {"src": "./images/03-Osaka/D20_Osaka_Kushikatsu-despedida-em-Osaka_ACERVO.webp", "label": "Despedida em Dotonbori & Namba", "source": "Acervo · 2/2"}
 ],
 21: [
  {"src": "./images/04-Retorno/D21_Voo_Retorno-Osaka-KIX-Brasil_ACERVO.webp", "label": "Retorno · Osaka → KIX → Brasil", "source": "Acervo · 1/2"},
  {"src": "./images/04-Retorno/D21_Voo_Nankai-Rapi-t-cruzando-a-baia_ACERVO.webp", "label": "Nankai Rapi:t cruzando a baía", "source": "Acervo · 2/2"}
 ]
};
const dayPhotoIdx = {};
function getDayLocalPhotos(diaNum) {
 return DAY_LOCAL_PHOTOS[Number(diaNum)] || [];
}
function getDayCoverUrl(diaNum, base) {
 return DAY_LOCAL_PHOTOS[Number(diaNum)]?.[0]?.src || getCityFallbackBg(base || DIAS[Number(diaNum) - 1]?.base);
}
function openLocalPhotoViewer(title, src) {
 photoViewerCurrentId = null;
 $('pv-title').textContent = title || 'Imagem do roteiro';
 $('photo-viewer-img').src = src || '';
 $('btn-pv-delete').classList.add('is-hidden');
 $('btn-pv-set-cover').classList.add('is-hidden');
 setModalOpen('photo-viewer-modal', true);
}
function paintLandmarkCard(diaNum, items, idx = 0) {
 const slot = $('rt-landmark-photo');
 if (!slot || E.rotDia !== diaNum || !items.length) return;
 const safeIdx = ((idx % items.length) + items.length) % items.length;
 dayPhotoIdx[diaNum] = safeIdx;
 const cur = items[safeIdx];
 const multi = items.length > 1;
 const fallbackUrl = getCityFallbackBg(DIAS[diaNum - 1]?.base);
 slot.innerHTML = `<div class="rt-photo-card${multi ? ' has-multi' : ''}" id="rt-photo-card">
  <img id="rt-photo-img" src="${esc(cur.src)}" alt="${esc(cur.label)}" decoding="async">
  ${multi ? `<button type="button" class="rt-photo-nav prev" data-photo-nav="-1" aria-label="Foto anterior">${svgIcon('chevronLeft', 'ui-ico-sm')}</button><button type="button" class="rt-photo-nav next" data-photo-nav="1" aria-label="Próxima foto">${svgIcon('chevronRight', 'ui-ico-sm')}</button><div class="rt-photo-dots" role="tablist" aria-label="Fotos do dia">${items.map((_, i) => `<button type="button" class="rt-photo-dot ${i === safeIdx ? 'active' : ''}" data-photo-dot="${i}" aria-label="Foto ${i + 1} de ${items.length}" aria-selected="${i === safeIdx}"></button>`).join('')}</div>` : ''}
  <div class="rt-photo-cap"><span>${esc(cur.label)}</span>${cur.source ? `<span style="opacity:0.75">${esc(cur.source)}</span>` : ''}</div>
 </div>`;
 const img = $('rt-photo-img');
 const card = $('rt-photo-card');
 if (img && card) {
  const markLoaded = () => card.classList.add('loaded');
  img.onload = markLoaded;
  if (img.complete && img.naturalWidth > 0) markLoaded();
  img.onerror = () => {
   if (cur.fallback && img.src !== cur.fallback) { img.src = cur.fallback; }
   else if (fallbackUrl && img.src !== fallbackUrl) { img.src = fallbackUrl; markLoaded(); }
   else { markLoaded(); }
  };
  let px = 0;
  if (multi) {
   card.addEventListener('touchstart', e => { if (e.touches.length === 1) px = e.touches[0].clientX; }, {passive: true});
   card.addEventListener('touchend', e => {
    if (!e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - px;
    if (Math.abs(dx) > 40) paintLandmarkCard(diaNum, items, dx < 0 ? safeIdx + 1 : safeIdx - 1);
   }, {passive: true});
   card.querySelectorAll('[data-photo-nav]').forEach(btn => {
    btn.onclick = e => {
     e.stopPropagation();
     paintLandmarkCard(diaNum, items, safeIdx + Number(btn.dataset.photoNav));
    };
   });
   card.querySelectorAll('[data-photo-dot]').forEach(dot => {
    dot.onclick = e => { e.stopPropagation(); paintLandmarkCard(diaNum, items, Number(dot.dataset.photoDot)); };
   });
  }
  img.onclick = () => {
   openLocalPhotoViewer(`D${String(diaNum).padStart(2, '0')} · ${cur.label}`, img.currentSrc || cur.src);
  };
 }
}

async function loadDayLandmarkPhoto(diaNum) {
 const slot = $('rt-landmark-photo');
 if (!slot) return;
 const localItems = getDayLocalPhotos(diaNum);
 const coverId = E.dayCovers && E.dayCovers[String(diaNum)];
 if (coverId) {
  try {
   const dayPhotos = await idbGetPhotos(`dia-${diaNum}`);
   if (E.rotDia !== diaNum) return;
   const hit = dayPhotos.find(p => p.id === coverId);
   if (hit) {
    paintLandmarkCard(diaNum, [{src: hit.dataUrl, fallback: '', label: hit.label || `Dia ${diaNum}`, source: 'Sua foto (offline)'}, ...localItems], 0);
    return;
   }
  } catch (_) {}
 }
 if (localItems.length) {
  paintLandmarkCard(diaNum, localItems, dayPhotoIdx[diaNum] || 0);
 } else if ($('rt-landmark-photo') && E.rotDia === diaNum) {
  $('rt-landmark-photo').innerHTML = '';
 }
}

function buildDayFullRouteUrl(d) {
 const places = [];
 const pushPlace = name => {
  const clean = String(name || '').replace(/\s*\([^)]*\)/g, '').trim();
  if (!clean || clean === '—' || (/voo|aeroporto/i.test(clean) && places.length > 0)) return;
  if (!places.some(p => p.toLowerCase() === clean.toLowerCase())) places.push(clean);
 };
 if (d.hotel && d.hotel !== '—') pushPlace(d.hotel + ', ' + d.base + ', Japan');
 (d.cron || []).forEach(c => { if (c.mapNome) pushPlace(c.mapNome + ', Japan'); });
 if (places.length < 2) (d.mapLinks || []).forEach(m => pushPlace(m.nome + ', Japan'));
 if (places.length < 2) {
  const pts = (d.cron || []).filter(c => Array.isArray(c.coords) && c.coords.length === 2).slice(0, 9);
  if (pts.length < 2) return '';
  const origin = `${pts[0].coords[0]},${pts[0].coords[1]}`;
  const dest = `${pts[pts.length - 1].coords[0]},${pts[pts.length - 1].coords[1]}`;
  const wp = pts.length > 2 ? '&waypoints=' + encodeURIComponent(pts.slice(1, -1).map(p => `${p.coords[0]},${p.coords[1]}`).join('|')) : '';
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}${wp}&travelmode=transit`;
 }
 const limited = places.slice(0, 9);
 const origin = encodeURIComponent(limited[0]);
 const dest = encodeURIComponent(limited[limited.length - 1]);
 const wp = limited.length > 2 ? '&waypoints=' + encodeURIComponent(limited.slice(1, -1).join('|')) : '';
 return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}${wp}&travelmode=transit`;
}

function haversineKm(a, b) {
 const R = 6371;
 const r = x => (x * Math.PI) / 180;
 const dLat = r(b[0] - a[0]);
 const dLng = r(b[1] - a[1]);
 const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLng / 2) ** 2;
 return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function formatKmPt(km) {
 return (Math.round(Number(km || 0) * 10) / 10).toFixed(1).replace('.', ',') + ' km';
}

function syncMapScreenState(isMap) {
 const rt = $('s-roteiro');
 const bodyEl = $('roteiro-body');
 const shell = $('rt-map-shell');
 if (rt) rt.classList.toggle('is-map-mode', isMap);
 document.body.classList.toggle('rt-map-active', isMap);
 if ($('rt-ed-head')) $('rt-ed-head').classList.toggle('is-hidden', isMap);
 if ($('city-chips')) $('city-chips').classList.toggle('is-hidden', isMap);
 if (bodyEl) bodyEl.classList.toggle('is-hidden', isMap);
 if (shell) shell.classList.toggle('is-hidden', !isMap);
 const dayBtn = $('btn-rt-mode-day');
 const mapBtn = $('btn-rt-mode-map');
 if (dayBtn) {
  dayBtn.classList.toggle('active', !isMap);
  dayBtn.setAttribute('aria-selected', String(!isMap));
 }
 if (mapBtn) {
  mapBtn.classList.toggle('active', isMap);
  mapBtn.setAttribute('aria-selected', String(isMap));
 }
 if (isMap && typeof syncMapViewportMetrics === 'function') syncMapViewportMetrics();
}

function setRoteiroMode(mode) {
 routeViewMode = mode === 'map' ? 'map' : (mode === 'list' ? 'list' : 'day');
 if (routeViewMode === 'map') {
  if (!mapBaseUserPicked) {
   const dCur = DIAS[(E.rotDia || E.diaV || 1) - 1] || DIAS[0];
   mapBaseFilter = dCur.base === 'Voo' ? 'Osaka' : (dCur.base || 'Tóquio');
   mapHighlightDia = dCur.dia;
  }
  mapFilterDia = mapFilterDia || 'all';
  ensureModule('map').then(() => renderRoteiro());
 } else {
  syncMapScreenState(false);
  renderRoteiro();
 }
}
// === END INTERACTIVE FULLSCREEN MAP ENGINE ===

function tickJst() {
 const now = new Date();
 const t = now.toLocaleTimeString('pt-BR', {timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit'});
 const h = Number(now.toLocaleTimeString('en-GB', {timeZone: 'Asia/Tokyo', hour: '2-digit', hour12: false}));
 const p = h >= 5 && h < 12 ? {k: '朝', l: 'manhã'} : (h >= 12 && h < 18 ? {k: '昼', l: 'tarde'} : {k: '夜', l: 'noite'});
 const brt = new Intl.DateTimeFormat('pt-BR', {timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false}).format(now);
 document.querySelectorAll('.live-jst').forEach(e => { e.textContent = t; e.title = `Tóquio ${t} JST · Brasil ${brt} BRT`; });
 document.querySelectorAll('.live-brt').forEach(e => { e.textContent = `BR ${brt}`; });
 document.querySelectorAll('.jst-period-kanji').forEach(e => { e.textContent = `${p.k} · BR ${brt}`; e.title = `Tóquio (${p.l}): ${t} · Brasília: ${brt}`; });
}

// Smart Advisor & Helpers
function getDayFatigueScore(diaNum) {
 const idx = diaNum - 1, cur = DIAS[idx];
 if (!cur) return {score: 0, heavyStreak: false};
 const prev = idx > 0 ? DIAS[idx - 1] : null;
 const curScore = (RISK_SCORE[cur.risco] || 1) + (cur.cron.length >= 6 ? 1 : 0);
 const prevScore = prev ? (RISK_SCORE[prev.risco] || 1) + (prev.cron.length >= 6 ? 1 : 0) : 0;
 return {score: curScore, heavyStreak: curScore >= 3 && prevScore >= 3};
}
function getClockNextIndex(diaNum, cronList) {
 const firstUnchecked = cronList.findIndex((_, i) => !E.cronCheck[`${diaNum}-${i}`]);
 if (firstUnchecked === -1) return -1;
 if (getTripPhase() !== 'during' || diaNum !== getDia()) return firstUnchecked;
 const nowMin = getTokyoNow().totalMin;
 const byClock = cronList.findIndex((c, i) => !E.cronCheck[`${diaNum}-${i}`] && parseStepMin(c.h) >= nowMin - 30);
 return byClock !== -1 ? byClock : firstUnchecked;
}
function matchMapForStep(d, stepText) {
 const own = (d.cron || []).find(c => c.a === stepText && c.mapUrl);
 if (own) return {nome: own.mapNome || 'Mapa', url: own.mapUrl};
 const links = d.mapLinks || [];
 const st = norm(stepText);
 let best = null, bestScore = 0;
 for (const lk of links) {
  const words = norm(lk.nome).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3);
  let sc = 0;
  for (const w of words) if (st.includes(w)) sc += w.length;
  if (sc > bestScore) { bestScore = sc; best = lk; }
 }
 return best;
}
function dicaHTML(t) {
 const parts = String(t || '').split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])/).map(x => x.trim()).filter(Boolean);
 if (parts.length < 2) return esc(t || '');
 return '<ul class="dica-list">' + parts.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
}

function buildSmartDayAdvice(d, phase, todayDia, tk) {
 const items = [];
 const isLive = phase === 'during' && d.dia === todayDia;
 const fatigue = getDayFatigueScore(d.dia);
 const plan = sumDiaVar(d);
 const spent = sumGastos(E.gastos.filter(g => Number(g.dia) === d.dia));
 const pct = plan > 0 ? spent / plan : 0;
 const steps = (d.cron || []).map((c, i) => ({c, i, min: parseStepMin(c.h)})).filter(x => x.min >= 0).sort((a, b) => a.min - b.min);
 const pendingRes = (d.reservas || []).map((r, i) => ({...r, key: `${d.dia}-${i}`})).filter(r => !E.resStatus[r.key]);

 if (plan > 0 && spent > plan) items.push({cls: 'bad', ico: 'alert', title: 'Orçamento do dia ultrapassado', text: `Você registrou ${y(spent - plan)} acima da verba variável prevista para D${d.dia}.`, action: 'gastos', actionLabel: 'Ver gastos'});
 else if (plan > 0 && pct >= 0.8) items.push({cls: 'warn', ico: 'cash', title: 'Atenção ao orçamento', text: `D${d.dia} já consumiu ${Math.round(pct * 100)}% da verba variável. Restam ${y(Math.max(0, plan - spent))}.`, action: 'gastos', actionLabel: 'Ver gastos'});

 if (isLive) {
  const overdue = steps.filter(x => x.min < tk.totalMin && !E.cronCheck[`${d.dia}-${x.i}`]);
  if (overdue.length) items.push({cls: 'warn', ico: 'alert', title: `${overdue.length} etapa(s) pendente(s)`, text: `O horário previsto de ${overdue[0].c.h} (${overdue[0].c.a}) já passou.`, action: 'roteiro', actionLabel: 'Revisar dia'});
 }

 const urgent = pendingRes.filter(r => r.urgencia === 'critica' || r.urgencia === 'alta');
 if (urgent.length) items.push({cls: urgent[0].urgencia === 'critica' ? 'bad' : 'warn', ico: 'ticket', title: 'Reserva exige atenção', text: `${urgent.length} reserva(s) prioritária(s) pendente(s): ${esc(urgent[0].item)} · ${esc(urgent[0].prazo)}.`, action: 'reservas', actionLabel: 'Ver reservas'});

 if (fatigue.score >= 3 || fatigue.heavyStreak || (d.cron || []).length >= 7) {
  const detail = fatigue.heavyStreak ? 'Este dia vem logo após outro dia intenso.' : `Agenda com ${(d.cron || []).length} etapas (${RISK_LBL[d.risco] || 'variável'}).`;
  items.push({cls: 'warn', ico: 'info', title: 'Ritmo de viagem elevado', text: `${detail}${d.cortar ? ` Corte sugerido: ${esc(d.cortar)}.` : ''}`, action: 'roteiro', actionLabel: 'Ver plano B'});
 }

 if (phase === 'before') {
  const missing = getAllCK().filter(c => c.pri === 'Essencial' && !E.ck[c.item]);
  if (missing.length) items.push({cls: 'warn', ico: 'doc', title: 'Preparação em andamento', text: `Faltam ${missing.length} itens essenciais no checklist. Próximo: ${esc(missing[0].item)}.`, action: 'checklist', actionLabel: 'Checklist'});
 }

 if (!items.length) {
  const done = (d.cron || []).filter((_, i) => E.cronCheck[`${d.dia}-${i}`]).length;
  items.push({cls: 'ok', ico: 'check', title: 'Tudo sob controle', text: `Sem conflitos nos dados de D${d.dia} (${done}/${(d.cron || []).length} etapas concluídas).`, action: 'roteiro', actionLabel: 'Ver roteiro'});
 }

 const order = {bad: 0, warn: 1, info: 2, ok: 3};
 return items.sort((a, b) => (order[a.cls] ?? 9) - (order[b.cls] ?? 9)).slice(0, 3);
}

// ===== RENDER HOJE =====
function getDayType(d) {
 const txt = [d.foco, d.manter || '', d.transporte || '', d.tag || ''].join(' ');
 if (/lavanderia|respiro|descanso|takkyubin/i.test(txt)) return 'respiro';
 if (/disney|usj|universal|parque/i.test(txt)) return 'parque';
 if (d.dia === 1 || d.dia === 10 || d.dia === 16 || d.dia === 19 || d.dia === 21 || /shinkansen|voo|chegada|retorno|bate-volta|hakone|kawaguchiko/i.test(txt)) return 'transito';
 return 'exploracao';
}
function shortTransitCopy(txt, maxLen = 138) {
 const s = String(txt || '').trim();
 if (s.length <= maxLen) return s;
 const cut = s.slice(0, maxLen);
 const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(' · '), cut.lastIndexOf(', '));
 return (end > 60 ? cut.slice(0, end) : cut.trim()) + '…';
}

function buildNextMilestone(phase, todayDia, tk) {
 if (phase === 'before') {
  const milestones = [
   {utc: Date.UTC(2026, 10, 24), label: 'Monitorar/comprar Voos Multi-City', sub: '330–360 dias antes', go: 'reservas'},
   {utc: Date.UTC(2027, 1, 24), label: 'Reservar Hotéis das 3 bases', sub: '6–9 meses antes (Tóquio, Quioto, Osaka)', go: 'hoteis'},
   {utc: Date.UTC(2027, 7, 26), label: 'Comprar Tokyo Disneyland (D3)', sub: '26/08/2027 às 02:00 BRT', go: 'reservas'},
   {utc: Date.UTC(2027, 7, 28), label: 'Comprar Tokyo DisneySea (D5)', sub: '28/08/2027 às 02:00 BRT', go: 'reservas'},
   {utc: Date.UTC(2027, 8, 9), label: 'Comprar USJ Studio Pass (D17)', sub: '~09/09/2027 (preço dinâmico)', go: 'reservas'},
   {utc: Date.UTC(2027, 8, 15), label: 'Kansai-Hiroshima Pass + Seguro + eSIM', sub: '1–2 meses antes', go: 'reservas'},
   {utc: Date.UTC(2027, 9, 5), label: 'Testar Cartão (3DS 2.0) no SmartEX', sub: '1 semana antes do EX Hayatoku 21', go: 'reservas'},
   {utc: Date.UTC(2027, 9, 12), label: 'Shinkansen EX Hayatoku 21 + Ônibus Fuji', sub: '21+ dias antes (assentos E/D)', go: 'reservas'},
   {utc: Date.UTC(2027, 9, 18), label: 'Visit Japan Web + Checklist Final', sub: 'Semana do embarque', go: 'checklist'},
   {utc: Date.UTC(2027, 9, 22), label: 'Embarque Sorocaba → GRU → Japão', sub: 'Sex 22/10/2027 à noite', go: 'checklist'}
  ];
  const next = milestones.find(m => m.utc >= tk.utcDayMs);
  if (!next) return null;
  const diff = Math.max(0, Math.round((next.utc - tk.utcDayMs) / 86400000));
  return {tag: diff === 0 ? 'HOJE' : `EM ${diff}D`, title: next.label, sub: next.sub, go: next.go};
 }
 if (phase === 'during') {
  const ops = {
   5: {title: 'Amanhã começa o Bloco Clima D6–D9', sub: 'Cheque a previsão 48h para encaixar Kawaguchiko no dia mais limpo, Hakone, Kamakura e Respiro', go: 'roteiro'},
   7: {title: 'Bloco D6–D9: Takkyubin → Quioto (até manhã D9)', sub: 'Envie a mala até 01/11 manhã (24h) ou peça entrega agendada p/ 02/11', go: 'hoteis'},
   14: {title: 'Amanhã (D15): Lavanderia + Takkyubin → Osaka', sub: 'Envie mala grande p/ Osaka antes do D16 (+ Kodai-ji à noite)', go: 'hoteis'},
   15: {title: 'Amanhã (D16): Ativar Kansai-Hiroshima Pass', sub: 'Vale de D16 a D20 (USJ D17, Hiroshima D19 e Himeji D20)', go: 'reservas'},
   19: {title: 'Amanhã (D20): Castelo de Himeji + Compras + Check-in Voo', sub: 'Último dia do Area Pass (combo Koko-en ¥ 2.600); mala vai no Nankai Rapi:t no D21!', go: 'reservas'}
  };
  const op = ops[todayDia];
  return op ? {tag: 'VÉSPERA', ...op} : null;
 }
 return null;
}

function renderHojeSmartAlerts(d, phase, todayDia, tk, hObj) {
 const box = $('hoje-smart-alerts');
 if (!box) return;
 const cards = [];
 const w = (E.wx || {})[d.dia];

 // 1. Radar de Chuva -> Plano B automático (dentro de Ajustes e Alerta)
 if (w && (w.code >= 51 || Number(w.pr || 0) >= 5)) {
  const isFuji = d.dia >= 6 && d.dia <= 9;
  cards.push(`<div class="smart-alert-card rain">
   <div class="smart-alert-top"><b>Radar de Chuva · Plano B ativado</b><span class="hanko-stamp">${w.pr >= 1 ? Math.round(w.pr) + ' mm' : 'Chuva'}</span></div>
   <p>${isFuji ? '<b>Bloco Flutuante D6–D9 (Monte Fuji):</b> troque este dia pelo Respiro/Lavanderia + Sakazen e guarde Kawaguchiko/Hakone para o dia mais limpo (48h antes). ' : ''}<b>Plano B:</b> ${esc(d.planoB)}</p>
  </div>`);
 }

 // 2. Alerta Último Trem (Shuden após 22:30 JST durante a viagem)
 if (phase === 'during' && (tk.totalMin >= 22 * 60 + 30 || tk.totalMin < 60)) {
  cards.push(`<div class="smart-alert-card shuden">
   <div class="smart-alert-top"><b>Alerta Último Trem (Shuden)</b><span class="hanko-stamp">23:30–00:50</span></div>
   <p>Trens param em breve. Se perder o último metrô, use o cartão Washi do hotel para táxi.</p>
   <div class="smart-alert-actions">
    ${hObj ? `<a class="mini-btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(hObj.nome + ', ' + hObj.cidade + ', Japan')}&amp;travelmode=transit" target="_blank" rel="noopener noreferrer">Rota p/ Hotel</a>` : ''}
    ${hObj ? `<button type="button" class="mini-btn" data-smart-taxi="1">Cartão Táxi JP</button>` : ''}
   </div>
  </div>`);
 }

 // 3. Suica baixo (quando saldo < ¥ 1.500 ou < transporte previsto do dia)
 const suicaNeed = Math.max(1500, Number(d.transp || 0));
 if (Number(E.suicaSaldo || 0) < suicaNeed && d.dia < 20) {
  cards.push(`<div class="smart-alert-card suica">
   <div class="smart-alert-top"><b>Suica / IC baixo (${yenOnly(E.suicaSaldo || 0)})</b><button type="button" class="mini-btn" data-smart-suica="1">+ Recarregar</button></div>
   <p>Transporte previsto no D${d.dia}: ${yenOnly(d.transp)}. Recarregue antes da catraca (ou zere nos D18–D21).</p>
  </div>`);
 }

 // 4. Próximo Marco por Contagem Regressiva
 const ms = buildNextMilestone(phase, todayDia, tk);
 if (ms) {
  cards.push(`<div class="smart-alert-card milestone">
   <div class="smart-alert-top"><span><span class="hanko-stamp ok" style="margin-right:6px">${esc(ms.tag)}</span><b>${esc(ms.title)}</b></span><button type="button" class="hj-link" data-smart-ms="${esc(ms.go)}"><span>Abrir</span>${svgIcon('chevronRight', 'ui-ico-sm')}</button></div>
   <p style="font-size:0.8rem">${esc(ms.sub)}</p>
  </div>`);
 }

 box.innerHTML = cards.join('');
 box.querySelector('[data-smart-suica]')?.addEventListener('click', openSuicaModal);
 box.querySelector('[data-smart-taxi]')?.addEventListener('click', () => {
  if (hObj) openPhraseModal(`Táxi · ${hObj.nome}`, `${hObj.jpName}\n${hObj.jpAddr}`, hObj.end);
 });
 box.querySelector('[data-smart-ms]')?.addEventListener('click', e => {
  const g = e.currentTarget.dataset.smartMs;
  if (g === 'checklist') { E.ckCat = 'Pendentes'; goTo('checklist'); }
  else if (g === 'roteiro') { goTo('roteiro'); }
  else openDados(g || 'reservas');
 });
 return cards.length;
}


function cleanDayTitle(foco) {
 const s = String(foco || '')
  .replace(/\s*\([^)]*\)/g, '')
  .replace(/\s+leve\b/gi, '')
  .replace(/\s{2,}/g, ' ')
  .trim();
 const parts = s.split(/\s*(?:\+|—|·)\s*/).filter(Boolean);
 return parts.length > 2 ? parts.slice(0, 2).join(' + ') : s;
}
function splitStepTitleAndDetails(title, como) {
 const raw = String(title || '').trim();
 const m = raw.match(/^([^(]+?)\s*\(([^)]+)\)(.*)$/);
 if (m && m[2].length > 18) {
  const shortTitle = (m[1] + (m[3] || '')).trim();
  const extra = m[2].trim();
  const combined = extra + (como ? '. ' + como : '');
  return {title: shortTitle, como: combined};
 }
 return {title: raw, como: como || ''};
}
function renderHoje() {
 const dCurCity = (DIAS[E.diaV - 1] || DIAS[0]).base;
 document.documentElement.dataset.city = dCurCity;

 const d = DIAS[E.diaV - 1] || DIAS[0];
 const phase = getTripPhase();
 const todayDia = getDia();
 const fatigue = getDayFatigueScore(E.diaV);
 const tk = getTokyoNow();
 const dayType = getDayType(d);
 $('s-hoje').classList.toggle('day-respiro', dayType === 'respiro');

 const code = CITY_CODE[d.base] || 'JPN';
 const jpCity = CITY_JP[d.base] || '日本';
 const platLabel = (d.plataforma || d.base || 'JR').trim();
 const cleanFoco = cleanDayTitle(d.foco);
 const rawHeroSummary = String(d.manter || d.dica || d.transporte || '').split(/[.;]/)[0].trim();
 const heroWords = rawHeroSummary ? rawHeroSummary.split(/\s+/) : [];
 const heroSummary = heroWords.length > 22 ? heroWords.slice(0, 22).join(' ') + '…' : rawHeroSummary;
 const heroSrc = getDayCoverUrl(d.dia, d.base);

 const lmPlat = getTransitLineMeta(platLabel + ' ' + d.transporte + ' ' + (d.stationBanner?.trem || ''));
 const platBg = lmPlat ? lmPlat.color : '#242C34';
 const hObj = HOTEIS.find(h => h.cidade === d.base) || null;
 const nextIdx = getClockNextIndex(E.diaV, d.cron);
 const nextWrap = $('next-action-wrap');

 const heroCardHTML = `<section class="ed-hero-stage" aria-label="Resumo do dia">
  <img class="hj-hero-bg" id="hj-hero-bg" src="${esc(heroSrc)}" alt="${esc(cleanFoco)}" decoding="async">
  <span class="ed-hero-jp" aria-hidden="true">${esc(jpCity)}</span>
  <div class="ed-hero-content">
   <h1 class="ed-hero-title">${esc(cleanFoco)}</h1>
   ${heroSummary ? `<p class="ed-hero-desc">${esc(heroSummary)}${heroSummary.endsWith('…') || heroSummary.endsWith('.') ? '' : '.'}</p>` : ''}
   <div class="ed-hero-meta">
    <span>${esc(d.base)}</span>
    <span class="ed-meta-dot" aria-hidden="true">·</span>
    <span>Ritmo ${esc((RISK_LBL[d.risco] || 'Leve').toLowerCase())}</span>
    <span class="ed-meta-dot" aria-hidden="true">·</span>
    <span class="ed-hero-wx" id="hj-wx-pill"><span id="hj-wx-ic">${rtIc('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/>', 'wx')}</span><b id="hj-wx-t">-</b><span id="hj-wx-s" class="is-hidden">Clima</span></span>
   </div>
  </div>
 </section>`;

 let opsCardHTML = '';
 if (nextIdx >= 0 && d.cron[nextIdx]) {
  const nc = d.cron[nextIdx];
  const nKey = `${E.diaV}-${nextIdx}`;
  const stepParts = splitStepTitleAndDetails(nc.a, nc.como);
  const hasAnyDone = (d.cron || []).some((_, i) => E.cronCheck[`${d.dia}-${i}`]);
  opsCardHTML = `<section class="ed-ops-panel" aria-label="Painel operacional do dia">
   <div class="ed-ops-info">
    <div class="ed-ops-step-copy">
     <span class="ed-ops-label">Próxima etapa · <span class="num">${esc(nc.h)}</span></span>
     <strong class="ed-ops-step-title">${esc(stepParts.title)}</strong>
    </div>
    <span class="ed-ops-transit"><i style="background:${platBg}" aria-hidden="true"></i><span>${esc(platLabel)}</span></span>
   </div>
   <div class="ed-ops-actions">
    <button type="button" class="btn-primary ed-ops-cta" id="btn-complete-next-now" data-nkey="${nKey}">${svgIcon('check', 'ui-ico-sm')}<span>Concluir etapa</span></button>
    <div class="ed-ops-links">
     <a class="ed-ops-link" href="${esc(nc.mapUrl || buildDayFullRouteUrl(d) || '#')}" target="_blank" rel="noopener noreferrer">${PIN_SVG}<span>Mapa</span></a>
     <button type="button" class="ed-ops-link" id="btn-hoje-open-meals">${svgIcon('meal', 'ui-ico-sm')}<span>Refeições</span></button>
     ${hasAnyDone ? `<button type="button" class="ed-ops-link" id="btn-undo-prev-step" aria-label="Voltar etapa anterior">${svgIcon('undo', 'ui-ico-sm')}<span>Desfazer</span></button>` : ''}
    </div>
   </div>
  </section>`;
 } else {
  opsCardHTML = `<section class="ed-ops-panel is-done" aria-label="Dia concluído">
   <div class="ed-ops-info">
    <div class="ed-ops-step-copy">
     <span class="ed-ops-label">Etapas de hoje</span>
     <strong class="ed-ops-step-title">Dia concluído · <span class="num">100%</span></strong>
    </div>
    <span class="ed-ops-done-mark" title="Dia concluído">済</span>
   </div>
  </section>`;
 }

 const startIdx = nextIdx >= 0 ? Math.max(0, Math.min(nextIdx, Math.max(0, (d.cron || []).length - 4))) : 0;
 const previewSteps = (d.cron || []).slice(startIdx, startIdx + 4);
 const seuDiaHTML = `<div class="ed-sec-row ed-sec-row-first">
   <h2 class="ed-sec-title">Seu dia</h2>
   <button type="button" class="ed-sec-link" id="btn-hoje-seu-dia-roteiro"><span>Ver roteiro</span>${svgIcon('chevronRight', 'ui-ico-sm')}</button>
  </div>
  <div class="ed-group">
   ${previewSteps.map((st, idx) => {
    const absIdx = startIdx + idx;
    const parts = splitStepTitleAndDetails(st.a, st.como);
    const subLine = parts.como || st.mapNome || d.base;
    const done = !!E.cronCheck[`${E.diaV}-${absIdx}`];
    const isNx = !done && absIdx === nextIdx;
    return `<button type="button" class="ed-tl-row${isNx ? ' is-next' : ''}" data-open-hj-cron="1">
     <span class="ed-tl-time">${esc(st.h || '-')}</span>
     <span class="ed-tl-copy"><b>${esc(parts.title)}</b><small>${esc(subLine)}</small></span>
     <span class="ed-row-chev">${done ? svgIcon('check', 'ui-ico-sm') : svgIcon('chevronRight', 'ui-ico-sm')}</span>
    </button>`;
   }).join('')}
  </div>
  <button type="button" class="ed-soft-btn" id="btn-hoje-ficha-dia" style="margin-top:12px">Ver ficha completa do dia</button>`;

 const baseHotelHTML = hObj ? `<div class="ed-group">
  <button type="button" class="ed-row" id="btn-hoje-hotel-taxi" title="Abrir cartão em japonês para táxi">
   <span class="ed-ico-tile">${svgIcon('mapPin', 'ui-ico-sm')}</span>
   <span class="ed-row-copy">
    <b class="ed-row-title">${esc(d.hotel)}</b>
    <small class="ed-row-sub">Base em ${esc(d.base)} · Endereço e cartão táxi JP</small>
   </span>
   <span class="ed-row-chev">${svgIcon('chevronRight', 'ui-ico-sm')}</span>
  </button>
 </div>` : `<div class="ed-group">
  <div class="ed-row" style="cursor:default">
   <span class="ed-ico-tile">${svgIcon('train', 'ui-ico-sm')}</span>
   <span class="ed-row-copy">
    <b class="ed-row-title">${esc(d.transporte || 'Retorno KIX → Brasil')}</b>
    <small class="ed-row-sub">${esc(d.horarios || '')}</small>
   </span>
  </div>
 </div>`;

 nextWrap.innerHTML = `${heroCardHTML}${opsCardHTML}`;
 const tlSlot = $('hoje-timeline-slot');
 const baseSlot = $('hoje-base-slot');
 if (tlSlot) tlSlot.innerHTML = seuDiaHTML;
 if (baseSlot) baseSlot.innerHTML = baseHotelHTML;

 if ($('btn-complete-next-now')) {
  const nKey = `${E.diaV}-${nextIdx}`;
  $('btn-complete-next-now').onclick = () => { E.cronCheck[nKey] = true; save(); renderHoje(); showToast('Etapa concluída'); };
 }
 if ($('btn-hoje-seu-dia-roteiro')) $('btn-hoje-seu-dia-roteiro').onclick = () => { E.rotDia = E.diaV; goTo('roteiro'); };
 if ($('btn-hoje-ficha-dia')) $('btn-hoje-ficha-dia').onclick = () => openDayModal(d.dia);
 $('s-hoje').querySelectorAll('[data-open-hj-cron]').forEach(b => {
  b.onclick = () => { const ca = $('hoje-cron-acc'); if (ca) { ca.open = true; $('btn-app-close-fab')?.classList.remove('is-hidden'); } };
 });
 if ($('btn-hoje-hotel-taxi') && hObj) {
  $('btn-hoje-hotel-taxi').onclick = () => openPhraseModal(`Táxi · ${hObj.nome}`, `${hObj.jpName}\n${hObj.jpAddr}`, hObj.end);
 }

 // Compact inline day budget inside soft editorial card
 const gastoDia = sumGastos(E.gastos.filter(g => Number(g.dia) === E.diaV));
 const planDia = sumDiaVar(d);
 const remDia = planDia - gastoDia;
 $('hoje-quick-widgets').innerHTML = `<div class="hj-bud-inline ed-soft-card">
  <div class="hj-bud-inline-row">
   <div class="hj-bud-inline-meta">
    <span class="hj-bud-inline-lbl">Orçamento de hoje (<span class="num">${yenOnly(gastoDia)}</span> de <span class="num">${yenOnly(planDia)}</span>)</span>
    <span class="hj-bud-inline-val ${remDia < 0 ? 'over' : ''}">${remDia < 0 ? 'Acima ' + yenOnly(Math.abs(remDia)) : 'Livre ' + yenOnly(remDia)} <small>(${brl(Math.abs(remDia))})</small></span>
    <div class="hj-bud-track"><i style="width:${Math.min(100, Math.round((gastoDia / Math.max(1, planDia)) * 100))}%;background:${gastoDia > planDia ? 'var(--bad)' : (gastoDia > planDia * 0.75 ? 'var(--warn)' : 'var(--ok)')}"></i></div>
   </div>
   <button type="button" class="hj-bud-inline-btn" id="btn-hoje-top-gasto">${svgIcon('plus', 'ui-ico-sm')}<span>Gasto</span></button>
  </div>
 </div>`;
 $('btn-hoje-top-gasto').onclick = openQuickGastoModal;

 // Clean Cronograma: pending first, completed collapsed behind discrete button
 const doneSteps = d.cron.filter((_, i) => E.cronCheck[`${E.diaV}-${i}`]).length;
 const stepPct = d.cron.length ? Math.round((doneSteps / d.cron.length) * 100) : 0;
 $('steps-counter').textContent = `${doneSteps}/${d.cron.length}`;
 $('hoje-steps-fill').style.width = `${stepPct}%`;

 const renderStepRow = (c, i) => {
  const key = `${E.diaV}-${i}`;
  const ck = !!E.cronCheck[key];
  const isNext = !ck && i === nextIdx;
  const stepIco = getStepIconName(c.a + ' ' + (c.como || ''));
  const dotContent = ck ? svgIcon('check', 'ui-ico-sm') : (isNext ? '' : svgIcon(stepIco, 'ui-ico-sm'));
  const lineMeta = stepIco === 'train' ? getTransitLineMeta(c.a + ' ' + (c.como || '')) : null;
  const fallbackMap = matchMapForStep(d, c.a);
  const mapHref = c.mapUrl || (fallbackMap ? fallbackMap.url : '');
  const mapLabel = c.mapNome ? c.mapNome.split('(')[0].trim() : (fallbackMap ? fallbackMap.nome.split('(')[0].trim() : 'Maps');
  return `<div class="tl-item-wrap ${ck ? 'tl-done' : ''} ${isNext ? 'tl-next' : ''}">
   <button type="button" aria-pressed="${ck}" aria-label="${ck ? 'Desmarcar' : 'Concluir'} ${esc(c.h)} ${esc(c.a)}" class="tl-check-btn" data-cron-key="${key}">
    <div class="tl-dot ${ck ? 'done' : ''}">${dotContent}</div>
   </button>
   <div class="tl-card">
    <div class="tl-card-top">
     <div class="tl-time-group">
      <span class="tl-hora">${esc(c.h)}</span>
      ${lineMeta ? `${getMetroRingHTML(lineMeta)}<span class="jr-capsule" style="color:${lineMeta.color};border-color:${lineMeta.color}">${esc(lineMeta.name)}</span>` : ''}
      ${isNext ? '<span class="hanko-stamp">AGORA</span>' : ''}
     </div>
    </div>
    <div class="tl-act">${esc(c.a)}</div>
    ${c.como ? `<div class="tl-como"><span class="tl-help-label">COMO FAZER</span><span>${esc(c.como)}</span></div>` : ''}
    <div class="tl-place">
     <div><span class="tl-help-label">ONDE IR</span><b>${esc(c.mapNome || mapLabel)}</b></div>
     ${mapHref ? `<a class="aff-pill" href="${esc(mapHref)}" target="_blank" rel="noopener noreferrer">${PIN_SVG}<span>Mapa</span></a>` : ''}
    </div>
   </div>
  </div>`;
 };

 const pendingItems = d.cron.map((c, i) => ({c, i})).filter(x => !E.cronCheck[`${E.diaV}-${x.i}`]);
 const completedItems = d.cron.map((c, i) => ({c, i})).filter(x => !!E.cronCheck[`${E.diaV}-${x.i}`]);

 $('cronograma').innerHTML = pendingItems.length
  ? pendingItems.map(x => renderStepRow(x.c, x.i)).join('')
  : '<div class="empty-state-box" style="padding:12px 0"><p>Todas as etapas do dia foram concluídas.</p></div>';

 const doneWrap = $('cronograma-done-wrap');
 const doneBox = $('cronograma-done');
 const ct = $('btn-toggle-completed');
 if (completedItems.length) {
  doneWrap.classList.remove('is-hidden');
  doneBox.innerHTML = completedItems.map(x => renderStepRow(x.c, x.i)).join('');
  doneBox.classList.toggle('is-hidden', !showCompletedSteps);
  ct.setAttribute('aria-expanded', String(showCompletedSteps));
  ct.textContent = showCompletedSteps ? `Ocultar concluídos (${completedItems.length})` : `Mostrar concluídos (${completedItems.length})`;
 } else {
  doneWrap.classList.add('is-hidden');
  doneBox.innerHTML = '';
 }

 // Rail schematic (Japanese station signboard + seamless vertical route diagram)
 const sb = d.stationBanner || {saida: d.saidaEstacao || d.transporte, lockers: 'Coin lockers nas estações principais (aceitam Suica)', trem: d.transporte};
 const lmCard = getTransitLineMeta(d.transporte + ' ' + (sb.trem || ''));
 const railAcc = $('hoje-rail-acc');
 if (railAcc) railAcc.open = false;
 if (window.__railLastDia !== d.dia) {
  window.__railLastDia = d.dia;
  window.__railShowAll = false;
 }
 const lineColor = lmCard ? lmCard.color : (d.base === 'Quioto' ? '#D99B38' : d.base === 'Osaka' ? '#5C73D6' : d.base === 'Voo' ? '#34D399' : '#C44941');
 const lineName = lmCard ? lmCard.name : platLabel;
 const lineCode = lmCard ? lmCard.code : code;
 if ($('hoje-rail-tag')) $('hoje-rail-tag').textContent = lmCard ? lmCard.name : code;

 const paintRailPanel = () => {
  const host = $('station-top-banner');
  if (!host) return;
  const allCron = d.cron || [];
  const showAll = !!window.__railShowAll;
  const stops = showAll ? allCron : allCron.slice(0, 4);
  const fullRouteUrl = buildDayFullRouteUrl(d);
  const timeRange = stops.length ? `${esc(stops[0]?.h || '')}–${esc(stops[stops.length - 1]?.h || '')}` : '';
  const lineSub = `${platLabel && platLabel !== lineName ? platLabel + ' · ' : ''}D${d.dia} · ${d.base}`;

  host.innerHTML = `<div class="rail-panel" style="--line-c:${lineColor}" role="region" aria-label="Eixo ferroviário do dia">
   <section class="rail-diagram-card">
    <div class="rail-line-banner">
     <div class="rail-line-left">
      <span class="rail-ring-emblem" aria-hidden="true">${esc(lineCode)}</span>
      <div class="rail-line-copy">
       <h4 class="rail-line-title">${esc(lineName)}</h4>
       <p class="rail-line-sub">${esc(lineSub)}</p>
      </div>
     </div>
     <div class="rail-line-meta">
      <span class="rail-meta-pill">${stops.length} ${stops.length === 1 ? 'parada' : 'paradas'}</span>
      ${timeRange ? `<small class="rail-meta-time">${timeRange}</small>` : ''}
     </div>
    </div>

    <div class="rail-axis-list">
     ${stops.map((st, idx) => {
      const isCur = (nextIdx >= 0 && idx === nextIdx) || (nextIdx < 0 && idx === 0);
      const done = !!E.cronCheck[`${E.diaV}-${idx}`];
      const placeTitle = st.mapNome ? st.mapNome.split('(')[0].trim() : st.a;
      const fallbackMap = matchMapForStep(d, st.a);
      const mapHref = st.mapUrl || (fallbackMap ? fallbackMap.url : '');
      return `<div class="rail-node${isCur ? ' current' : ''}${done ? ' done' : ''}">
       <span class="rail-node-time">${esc(st.h)}</span>
       <div class="rail-track-col" aria-hidden="true"><span class="rail-dot">${done ? svgIcon('check', 'rail-dot-ck') : ''}</span></div>
       <div class="rail-node-body">
        <div class="rail-node-top">
         <div class="rail-node-title-wrap">
          <strong class="rail-node-name">${esc(placeTitle)}</strong>
          ${isCur ? '<span class="rail-now-pill">AGORA</span>' : done ? '<span class="rail-done-tag">Feito</span>' : ''}
         </div>
         ${mapHref ? `<a class="rail-stop-pin" href="${esc(mapHref)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir ${esc(placeTitle)} no Google Maps" title="Abrir no Maps">${PIN_SVG}</a>` : ''}
        </div>
        <div class="rail-node-sub">${esc(st.a)}</div>
       </div>
      </div>`;
     }).join('')}
    </div>

    ${allCron.length > 4 ? `<button type="button" class="rail-expand-btn" id="btn-rail-expand"><span>${showAll ? 'Mostrar 4 principais' : `Ver todas as ${allCron.length} paradas`}</span>${svgIcon(showAll ? 'chevronLeft' : 'chevronRight', 'ui-ico-sm')}</button>` : ''}
   </section>

   <div class="rail-guide-sec">
    <div class="rail-sec-eyebrow">Guia da estação</div>
    <div class="rail-tactical-3">
     <div class="rail-tactical-box">
      <span class="tac-ic tac-exit">${svgIcon('arrowRight', 'ui-ico')}</span>
      <div class="rail-tactical-copy">
       <div class="rail-tactical-lbl">Saída da Estação</div>
       <div class="rail-tactical-txt">${esc(sb.saida)}</div>
      </div>
     </div>
     <div class="rail-tactical-box">
      <span class="tac-ic tac-route">${svgIcon('train', 'ui-ico')}</span>
      <div class="rail-tactical-copy">
       <div class="rail-tactical-lbl">Rota &amp; Baldeação</div>
       <div class="rail-tactical-txt">${esc(sb.trem)}</div>
      </div>
     </div>
     <div class="rail-tactical-box tac-lock">
      <span class="tac-ic">${svgIcon('bag', 'ui-ico')}</span>
      <div class="rail-tactical-copy">
       <div class="rail-tactical-lbl warn">Coin Lockers</div>
       <div class="rail-tactical-txt">${esc(sb.lockers)}</div>
      </div>
     </div>
    </div>
   </div>

   ${fullRouteUrl ? `<a class="rail-maps-cta" href="${esc(fullRouteUrl)}" target="_blank" rel="noopener noreferrer">${PIN_SVG}<span>Abrir rota completa do Dia ${d.dia} no Google Maps</span></a>` : ''}
  </div>`;

  const expBtn = $('btn-rail-expand');
  if (expBtn) expBtn.onclick = () => { window.__railShowAll = !window.__railShowAll; paintRailPanel(); };
 };
 paintRailPanel();

 // Plan B & alerts (all consolidated inside Ajustes e Alerta, collapsed by default)
 const alertCount = [d.alertaTaxFree, d.transicaoVoo, fatigue.heavyStreak].filter(Boolean).length;
 $('planb-list').innerHTML = `
  ${d.alertaTaxFree ? `<div class="planb warn"><div class="pb-ico">${svgIcon('alert', 'ui-ico')}</div><div><h5>Tax-Free &amp; Passaporte</h5><p>${esc(d.alertaTaxFree)}</p></div></div>` : ''}
  ${d.transicaoVoo ? `<div class="planb blue"><div class="pb-ico">${svgIcon('train', 'ui-ico')}</div><div><h5>Transição Aérea &amp; Sorocaba</h5><p>${esc(d.transicaoVoo)}</p></div></div>` : ''}
  ${fatigue.heavyStreak ? `<div class="planb warn"><div class="pb-ico">${svgIcon('bolt', 'ui-ico')}</div><div><h5>Fadiga acumulada (D${E.diaV - 1} + D${E.diaV})</h5><p>Dois dias seguidos de carga alta. Priorize <b>${esc(d.manter)}</b>.</p></div></div>` : ''}
  ${d.fusoSono ? `<div class="planb"><div class="pb-ico">${svgIcon('info', 'ui-ico')}</div><div><h5>Adaptação de Fuso &amp; Sono</h5><p>${esc(d.fusoSono)}</p></div></div>` : ''}
  <div class="planb"><div class="pb-ico">${svgIcon('refresh', 'ui-ico')}</div><div><h5>Se o ritmo apertar (cortar)</h5><p>${esc(d.cortar)}</p></div></div>
  <div class="planb blue"><div class="pb-ico">${svgIcon('rain', 'ui-ico')}</div><div><h5>Com chuva (Plano B)</h5><p>${esc(d.planoB)}</p></div></div>`;

 // Meals (collapsed by default)
 // Meals (lazy-loaded when accordion opens)
 const mealsArr = d.mealsRich || [];
 $('hoje-meals-count').textContent = `${mealsArr.length} ${mealsArr.length === 1 ? 'sugestão' : 'sugestões'}`;
 if ($('meal-list')) $('meal-list').dataset.renderedDay = '';
 if ($('hoje-meals-acc')?.open) {
  ensureModule('meals').then(() => {
   if (E.diaV === d.dia && typeof window.renderHojeMeals === 'function') window.renderHojeMeals(d);
  });
 }
 $('day-detail').classList.add('is-hidden');
 E.showDetail = false;
 $('ver-mais').setAttribute('aria-expanded', 'false');
 $('ver-mais').textContent = 'Ver ficha completa do dia';

 // Daily etiquette + Assistente do Dia (inside Ajustes e Alerta)
 const _etq = GUIAS.etiqueta || []; const tip = _etq.length ? _etq[(d.dia - 1) % _etq.length] : null;
 const advice = buildSmartDayAdvice(d, phase, todayDia, tk);
 $('hoje-extra').innerHTML = `
  ${tip ? `<div class="hj-tip">${rtIc('<path d="M11 5 6 9H2v6h4l5 4zM16 9a4 4 0 0 0 0 6"/>')}<div><span>ETIQUETA NO JAPÃO · D${d.dia}</span><p><b>${esc(tip.t)}:</b> ${esc(tip.d)}</p></div></div>` : ''}
  <div style="margin-top:10px">
   ${advice.map(it => `<div class="smart-advisor-item"><span class="smart-dot ${it.cls}">${svgIcon(it.ico, 'ui-ico-sm')}</span><div class="smart-advisor-copy"><b>${it.title}</b><p>${it.text}</p></div>${it.action ? `<button type="button" class="smart-advisor-action" data-smart-go="${it.action}"><span>${it.actionLabel}</span>${svgIcon('chevronRight', 'ui-ico-sm')}</button>` : ''}</div>`).join('')}
  </div>`;

 paintHjWx(d.dia);
 const smartCardsCount = renderHojeSmartAlerts(d, phase, todayDia, tk, hObj) || 0;
 const totalAlerts = alertCount + smartCardsCount + advice.filter(a => a.cls !== 'ok').length;
 if ($('hoje-planb-tag')) 
 {
  const atmCardMap = {
   1: {t: 'Saque 1 · ¥ 25.000 (Narita / 7-Eleven)', d: 'Use caixa 7-Bank ou Lawson Bank. SEMPRE selecione "Charge in JPY" (nunca conversão em BRL/DCC!). Cobre D1–D9.'},
   10: {t: 'Saque 2 · ¥ 25.000 (Quioto · 7-Eleven / JP Bank)', d: 'Quioto e Nara têm mais templos e mercados que preferem espécie. Faça 1 saque consolidado para evitar taxas repetidas.'},
   16: {t: 'Saque 3 (Opcional) · ¥ 10.000–15.000 (Osaka)', d: 'Só saque se o saldo em espécie cair abaixo de ¥ 8.000. Osaka aceita cartão/Suica quase em todo lugar.'},
   18: {t: 'Zeragem D18–D21 · Não sobrar Suica nem espécie!', d: 'Suica físico (JR East) NÃO tem reembolso em Osaka/KIX! A partir de hoje, recarregue apenas de ¥ 500 em ¥ 500.'},
   19: {t: 'Zeragem D18–D21 · Recarregar Suica de ¥ 500 em ¥ 500', d: 'Evite deixar saldo preso no Suica físico (sem reembolso na área JR West / KIX).'},
   20: {t: 'Zeragem D20–D21 · Zerar moedas e Suica', d: 'Use moedas/notas e o resto do Suica em konbinis ou lojas com pagamento misto (entrega o saldo e paga a diferença no cartão).'},
   21: {t: 'Regra de Saída KIX · Zerar Suica e Espécie', d: 'No aeroporto KIX / Duty Free, use pagamento misto para zerar todo o saldo restante do Suica e moedas antes do embarque!'}
  }[d.dia];
  if (atmCardMap && $('hoje-smart-alerts')) {
   $('hoje-smart-alerts').insertAdjacentHTML('afterbegin', '<div class="smart-alert-card suica"><div style="font-weight:700;font-size:13.5px;color:var(--warn)">' + esc(atmCardMap.t) + '</div><p style="margin-top:4px;font-size:12.5px;color:var(--text2)">' + esc(atmCardMap.d) + '</p></div>');
  }
 }
$('hoje-planb-tag').textContent = totalAlerts ? `${totalAlerts} alerta(s)` : 'Cortes & chuva';
 {
  const pbSpan = document.querySelector('#hoje-planb-acc > summary .hoje-sum-ico > span');
  if (pbSpan) {
   const wxD = (E.wx || {})[d.dia];
   const rainMm = wxD && Number(wxD.rain || 0);
   const atmDayMsg = {
    1: 'Saque 1 (¥25k no 7-Bank · escolher Charge in JPY)',
    10: 'Saque 2 em Quioto (¥25k no 7-Eleven / JP Bank)',
    16: 'Saque 3 opcional (só se espécie < ¥8.000)',
    18: 'Zeragem Suica: recarregue só de ¥500 em ¥500',
    19: 'Zeragem Suica: recarregue só de ¥500 em ¥500',
    20: 'Zeragem: gaste moedas e resto do Suica no konbini',
    21: 'Saída KIX: zere Suica e espécie no Duty Free (misto)'
   }[d.dia];
   if (atmDayMsg) pbSpan.textContent = atmDayMsg;
   else if (rainMm >= 3) pbSpan.textContent = 'Chuva (' + Math.round(rainMm) + 'mm) · Ver Plano B';
   else if (Number(E.suicaSaldo || 0) < 1000 && d.transp > 0) pbSpan.textContent = 'Suica baixo (' + yenOnly(E.suicaSaldo || 0) + ') · Recarregar';
   else if (d.planoB) pbSpan.textContent = 'Plano B: ' + d.planoB.slice(0, 44) + (d.planoB.length > 44 ? '…' : '');
   else pbSpan.textContent = 'Dicas & Plano B do Dia ' + d.dia;
  }
 }
 loadWx(d, false);
 {
  const allDoneToday = d.cron.length > 0 && d.cron.every((_, i) => E.cronCheck[d.dia + '-' + i]);
  const bf = document.querySelector('#s-hoje .ed-hero-card');
  if (bf) {
   bf.querySelector('.eki-stamp-seal')?.remove();
   if (allDoneToday) {
    bf.insertAdjacentHTML('beforeend', '<div class="eki-stamp-seal" aria-label="Dia concluído"><small>' + esc(CITY_JP[d.base] || '日本') + '</small><b>済</b></div>');
   }
  }
 }
 const hjCoverId = E.dayCovers && E.dayCovers[String(d.dia)];
 if (hjCoverId && $('hj-hero-bg')) {
  const reqDia = d.dia;
  idbGetPhotos(`dia-${reqDia}`).then(list => {
   const hit = list.find(p => p.id === hjCoverId);
   const el = $('hj-hero-bg');
   if (hit && el && E.diaV === reqDia) el.src = hit.dataUrl;
  }).catch(() => {});
 }
 tickJst();
 if (!window.__jst) window.__jst = setInterval(tickJst, 15000);
 if (activeScreen === 'hoje') syncHash('hoje');
 updateHeader('hoje');
}

function toggleDetail() {
 const d = DIAS[E.diaV - 1] || DIAS[0];
 E.showDetail = !E.showDetail;
 const el = $('day-detail'), btn = $('ver-mais');
 el.classList.toggle('is-hidden', !E.showDetail);
 btn.setAttribute('aria-expanded', String(E.showDetail));
 btn.textContent = E.showDetail ? 'Ocultar ficha completa' : 'Ver ficha completa do dia';
 if (!E.showDetail) return;
 const hObj = HOTEIS.find(h => h.cidade === d.base);
 const jpBox = (hObj && hObj.jpAddr) ? `<div class="jp-card-box"><div class="jp-card-txt"><b>${esc(hObj.jpName)}</b><br>${esc(hObj.jpAddr)}</div><button type="button" class="copy-mini-btn" id="btn-copy-hoje-jp" data-copy-jp="${esc(hObj.jpName + ' ' + hObj.jpAddr)}">Copiar JP</button></div>` : '';
 const mapsHtml = (d.mapLinks && d.mapLinks.length) ? `<div class="drow"><div class="dl">Google Maps</div><div class="dv maps-wrap">${d.mapLinks.map(m => `<a class="ext-link-btn maps-action" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer"><span class="maps-action-mark">${PIN_SVG}</span><span>${esc(m.nome)}</span><span class="maps-action-tail">Abrir</span></a>`).join('')}</div></div>` : '';
 el.innerHTML = `<div class="card" style="margin-top:10px">
  <div class="drow"><div class="dl">Hotel</div><div class="dv">${esc(d.hotel)}${jpBox}</div></div>
  <div class="drow"><div class="dl">Transporte</div><div class="dv">${esc(d.transporte)}</div></div>
  ${d.saidaEstacao ? `<div class="drow"><div class="dl">Saída Estação</div><div class="dv">${esc(d.saidaEstacao)}</div></div>` : ''}
  <div class="drow"><div class="dl">Manter</div><div class="dv">${esc(d.manter)}</div></div>
  <div class="drow"><div class="dl">Dicas</div><div class="dv">${dicaHTML(d.dica)}</div></div>
  ${mapsHtml}
  <div class="drow"><div class="dl">Total dia</div><div class="dv">${y(sumDiaTotal(d))} (espécie guia: ${y(d.dinheiro)})</div></div>
 </div>`;
 if ($('btn-copy-hoje-jp')) $('btn-copy-hoje-jp').onclick = () => copyTextOffline($('btn-copy-hoje-jp').dataset.copyJp, 'Endereço em japonês copiado');
}

// ===== RENDER ROTEIRO =====
const CHEV_SVG = '<svg class="hoje-acc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';
function maAcc(icoName, color, titleHtml, tag, body, open = false, extraAttr = '', subHtml = '') {
 return `<details class="hoje-extras-acc"${open ? ' open' : ''}${extraAttr ? ' ' + extraAttr : ''}>
  <summary>
   <span class="hoje-sum-ico" style="--sum-c:${color}">${svgIcon(icoName, 'ui-ico-sm')}<span class="ed-sum-txt"><b>${titleHtml}</b>${subHtml ? `<small>${subHtml}</small>` : ''}</span></span>
   <span class="hoje-sum-right">${tag ? `<span class="sub-tag mono">${tag}</span>` : ''}${CHEV_SVG}</span>
  </summary>
  <div class="hoje-acc-body" style="padding-top:10px">${body}</div>
 </details>`;
}

function getAllCK() { return [...CHECKLIST, ...(Array.isArray(E.customCk) ? E.customCk : [])]; }

// ===== ÚTEIS / DADOS =====
function openPhraseModal(pt, jp, romaji) {
 $('pm-pt').textContent = pt;
 $('phrase-modal-jp').textContent = jp;
 $('pm-romaji').textContent = romaji;
 setModalOpen('phrase-modal', true);
}
function speakJP(text) {
 try {
  if (!('speechSynthesis' in window)) { showToast('Áudio indisponível neste navegador'); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(text || ''));
  u.lang = 'ja-JP'; u.rate = 0.92;
  window.speechSynthesis.speak(u);
  showToast('Reproduzindo pronúncia em japonês…');
 } catch (_) { showToast('Não foi possível reproduzir o áudio'); }
}

function renderTakkyubinCardsHtml() {
 return TAKKYUBIN_CARDS.map((tk, idx) => `<div class="washi-meishi">
  <div class="washi-meishi-kicker">${esc(tk.dia)} · ${esc(tk.rota)} · ${esc(tk.checkin)}</div>
  <div class="washi-meishi-jp" style="font-size:0.96rem;line-height:1.55">${esc(tk.jp)}</div>
  <div class="washi-meishi-romaji">${esc(tk.hotel)}</div>
  <div class="washi-meishi-actions">
   <button type="button" class="washi-btn primary" data-show-takkyubin="${idx}">Tela Cheia</button>
   <button type="button" class="washi-btn" data-speak-takkyubin="${idx}">Ouvir JP</button>
   <button type="button" class="washi-btn" data-copy-phrase="${esc(tk.jp)}">Copiar JP</button>
  </div>
 </div>`).join('');
}


// ===== MODULAR INCREMENTAL TRIP + STATE EXPORT / IMPORT ENGINE =====
const TRIP_OVERRIDE_KEY = 'j27.tripOverrides';
const TRIP_OVERRIDE_RECOVERY_KEY = 'j27.tripOverrides.recovery';
const TRIP_MODULE_KEYS = ['trip', 'dias', 'hoteis', 'reservas', 'checklist', 'estrategias', 'guias', 'estado'];
const TRIP_MODULE_META = {
 trip: { label: 'Configuração da viagem', desc: 'Título, datas, fuso e teto BRL' },
 dias: { label: 'Roteiro completo', desc: 'Dias, cronograma, transporte e orçamento diário' },
 hoteis: { label: 'Hotéis e alternativas', desc: 'Bases selecionadas e opções econômicas' },
 reservas: { label: 'Pré-reservas', desc: 'Prazos, canais e links oficiais' },
 checklist: { label: 'Checklist base', desc: 'Itens padrão de preparo e mala' },
 estrategias: { label: 'Saque, Malas e Takkyubin', desc: 'ATM, guia Big & Tall e envios' },
 guias: { label: 'Guias, frases e emergências', desc: '15 categorias em guias.json' },
 estado: { label: 'Meu progresso e gastos', desc: 'Gastos, checks, reservas, notas, câmbio e rotas GPX' }
};

function deepClone(v) {
 if (v === undefined) return undefined;
 try { return structuredClone(v); }
 catch (_) { return JSON.parse(JSON.stringify(v)); }
}
function replaceArrayInPlace(target, next) {
 if (!Array.isArray(target) || !Array.isArray(next)) return;
 target.splice(0, target.length, ...deepClone(next));
}
function replaceObjectInPlace(target, next) {
 if (!target || typeof target !== 'object' || !next || typeof next !== 'object') return;
 Object.keys(target).forEach(k => delete target[k]);
 Object.assign(target, deepClone(next));
}
function isPlainObj(v) {
 return Boolean(v && typeof v === 'object' && !Array.isArray(v));
}

const TRIP_BASE_DEFAULTS = {
 trip: deepClone({
  titulo: TRIP.titulo,
  inicio: TRIP.inicio,
  fim: TRIP.fim,
  timezone: TRIP.timezone,
  orcamentoMetaBrl: TRIP.orcamentoMetaBrl
 }),
 dias: deepClone(DIAS),
 hoteis: { bases: deepClone(HOTEIS), alternativas: deepClone(HOTEIS_ALT) },
 reservas: deepClone(PRE_RESERVAS),
 checklist: deepClone(CHECKLIST),
 estrategias: {
  saque: deepClone(SAQUE_ESTRATEGIA),
  malasBigTall: deepClone(MALAS_BIG_TALL),
  takkyubin: deepClone(TAKKYUBIN_CARDS),
  bagagem: deepClone(BAGAGEM_ESTRATEGIA)
 },
 guias: null
};

let _tripOverridesState = { schemaVersion: 66, updatedAt: '', modules: {} };
let _pendingImportPlan = null;

function populateDaySelects() {
 const dayOpts = DIAS.map(d => `<option value="${d.dia}">Dia ${d.dia} · ${formatDiaDate(d.dia)} (${esc(d.base)})</option>`).join('');
 if ($('gdia')) $('gdia').innerHTML = dayOpts;
 if ($('egdia')) $('egdia').innerHTML = dayOpts;
 if ($('mg-dia')) $('mg-dia').innerHTML = DIAS.map(x => `<option value="${x.dia}">D${String(x.dia).padStart(2, '0')} · ${formatDiaDate(x.dia)} · ${esc(x.base)}</option>`).join('');
}

function recomputeTripMetrics() {
 ORCAMENTO_META_BRL = Number(TRIP.orcamentoMetaBrl) > 0 ? Number(TRIP.orcamentoMetaBrl) : 20000;
 ORCAMENTO = DIAS.reduce((s, d) => s + Number(d.food || 0) + Number(d.transp || 0) + Number(d.ingressos || 0) + Number(d.hotelYen || 0) + Number(d.compras || 0), 0);
 ORCAMENTO_COMPRAS = DIAS.reduce((s, d) => s + Number(d.compras || 0), 0);
 TRIP.orcamento = ORCAMENTO;
 TRIP.orcamentoCompras = ORCAMENTO_COMPRAS;
 TRIP.orcamentoMetaBrl = ORCAMENTO_META_BRL;
 if (typeof TRIP.inicio === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(TRIP.inicio)) {
  const [yy, mm, dd] = TRIP.inicio.split('-').map(Number);
  START_DATE = new Date(yy, mm - 1, dd, 0, 0, 0, 0);
  START_DAY_UTC = Date.UTC(yy, mm - 1, dd);
  if (typeof TRIP.fim === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(TRIP.fim)) {
   const [fy, fm, fd] = TRIP.fim.split('-').map(Number);
   END_DAY_UTC = Date.UTC(fy, fm - 1, fd);
  } else {
   END_DAY_UTC = START_DAY_UTC + Math.max(0, DIAS.length - 1) * 86400000;
  }
 }
 populateDaySelects();
}

function getActiveOverrideModules() {
 const mods = _tripOverridesState?.modules || {};
 return TRIP_MODULE_KEYS.filter(k => k !== 'estado' && mods[k] !== undefined);
}

function readLocalTripOverrides() {
 try {
  const raw = localStorage.getItem(TRIP_OVERRIDE_KEY);
  if (!raw) return null;
  const parsed = JSON.parse(raw);
  if (parsed && isPlainObj(parsed.modules)) return parsed;
 } catch (_) {}
 return null;
}

function persistTripOverrides(nextObj, opts = {}) {
 const payload = {
  schemaVersion: TRIP.schemaVersion,
  updatedAt: new Date().toISOString(),
  modules: isPlainObj(nextObj?.modules) ? nextObj.modules : {}
 };
 _tripOverridesState = payload;
 try {
  const prev = localStorage.getItem(TRIP_OVERRIDE_KEY);
  if (prev) localStorage.setItem(TRIP_OVERRIDE_RECOVERY_KEY, prev);
  localStorage.setItem(TRIP_OVERRIDE_KEY, JSON.stringify(payload));
 } catch (_) {
  showToast('Override salvo apenas em memória/IndexedDB (localStorage cheio)');
 }
 idbSaveTripOverrides(payload);
 if (!opts.silentSync) broadcastSyncEvent('overrides');
}

function applySingleModuleToMemory(mod, data) {
 if (mod === 'trip' && isPlainObj(data)) {
  if (typeof data.titulo === 'string' && data.titulo.trim()) TRIP.titulo = data.titulo.trim();
  if (typeof data.inicio === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.inicio)) TRIP.inicio = data.inicio;
  if (typeof data.fim === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.fim)) TRIP.fim = data.fim;
  if (typeof data.timezone === 'string' && data.timezone.trim()) TRIP.timezone = data.timezone.trim();
  if (Number.isFinite(Number(data.orcamentoMetaBrl)) && Number(data.orcamentoMetaBrl) > 0) TRIP.orcamentoMetaBrl = Number(data.orcamentoMetaBrl);
 } else if (mod === 'dias' && Array.isArray(data) && data.length) {
  replaceArrayInPlace(DIAS, data);
  DIAS.sort((a, b) => Number(a.dia || 0) - Number(b.dia || 0));
 } else if (mod === 'hoteis') {
  if (Array.isArray(data)) replaceArrayInPlace(HOTEIS, data);
  else if (isPlainObj(data)) {
   if (Array.isArray(data.bases)) replaceArrayInPlace(HOTEIS, data.bases);
   if (Array.isArray(data.alternativas)) replaceArrayInPlace(HOTEIS_ALT, data.alternativas);
  }
 } else if (mod === 'reservas' && Array.isArray(data)) {
  replaceArrayInPlace(PRE_RESERVAS, data);
 } else if (mod === 'checklist' && Array.isArray(data)) {
  replaceArrayInPlace(CHECKLIST, data);
 } else if (mod === 'estrategias' && isPlainObj(data)) {
  if (isPlainObj(data.saque)) replaceObjectInPlace(SAQUE_ESTRATEGIA, data.saque);
  if (isPlainObj(data.malasBigTall)) replaceObjectInPlace(MALAS_BIG_TALL, data.malasBigTall);
  if (Array.isArray(data.takkyubin)) replaceArrayInPlace(TAKKYUBIN_CARDS, data.takkyubin);
  if (Array.isArray(data.bagagem)) replaceArrayInPlace(BAGAGEM_ESTRATEGIA, data.bagagem);
 } else if (mod === 'guias' && isPlainObj(data)) {
  Object.keys(data).forEach(k => { GUIAS[k] = deepClone(data[k]); });
 }
}

function applyAllDefaultsToMemory() {
 applySingleModuleToMemory('trip', TRIP_BASE_DEFAULTS.trip);
 replaceArrayInPlace(DIAS, TRIP_BASE_DEFAULTS.dias);
 replaceArrayInPlace(HOTEIS, TRIP_BASE_DEFAULTS.hoteis.bases);
 replaceArrayInPlace(HOTEIS_ALT, TRIP_BASE_DEFAULTS.hoteis.alternativas);
 replaceArrayInPlace(PRE_RESERVAS, TRIP_BASE_DEFAULTS.reservas);
 replaceArrayInPlace(CHECKLIST, TRIP_BASE_DEFAULTS.checklist);
 replaceObjectInPlace(SAQUE_ESTRATEGIA, TRIP_BASE_DEFAULTS.estrategias.saque);
 replaceObjectInPlace(MALAS_BIG_TALL, TRIP_BASE_DEFAULTS.estrategias.malasBigTall);
 replaceArrayInPlace(TAKKYUBIN_CARDS, TRIP_BASE_DEFAULTS.estrategias.takkyubin);
 replaceArrayInPlace(BAGAGEM_ESTRATEGIA, TRIP_BASE_DEFAULTS.estrategias.bagagem);
 if (TRIP_BASE_DEFAULTS.guias) replaceObjectInPlace(GUIAS, TRIP_BASE_DEFAULTS.guias);
}

function applySavedTripOverrides(fromObj) {
 const ov = fromObj || readLocalTripOverrides();
 if (!ov || !isPlainObj(ov.modules)) {
  _tripOverridesState = { schemaVersion: TRIP.schemaVersion, updatedAt: '', modules: {} };
  applyAllDefaultsToMemory();
  recomputeTripMetrics();
  return false;
 }
 _tripOverridesState = ov;
 applyAllDefaultsToMemory();
 Object.keys(ov.modules).forEach(mod => {
  if (mod === 'estado' || ov.modules[mod] === undefined) return;
  if (mod === 'guias' && !TRIP_BASE_DEFAULTS.guias) return; // applied on __onGuiasBaseLoaded
  applySingleModuleToMemory(mod, ov.modules[mod]);
 });
 recomputeTripMetrics();
 return getActiveOverrideModules().length > 0;
}

window.__onGuiasBaseLoaded = baseData => {
 if (!TRIP_BASE_DEFAULTS.guias && isPlainObj(baseData)) {
  TRIP_BASE_DEFAULTS.guias = deepClone(baseData);
 }
 const ovGuias = _tripOverridesState?.modules?.guias;
 if (isPlainObj(ovGuias)) {
  applySingleModuleToMemory('guias', ovGuias);
 }
};

function rerenderAllVisibleScreens() {
 updateNotifBadge();
 if (typeof updateHeader === 'function') updateHeader(activeScreen);
 if ($('dados-modal')?.classList.contains('open')) renderDados();
 if (activeScreen === 'hoje') renderHoje();
 if (activeScreen === 'roteiro') renderRoteiro();
 if (activeScreen === 'gastos') renderGastos();
 if (activeScreen === 'checklist') renderCK();
 if (activeScreen === 'info') renderGuias();
}

function resetTripOverrides(moduleKey) {
 if (moduleKey && moduleKey !== 'all') {
  const nextMods = Object.assign({}, _tripOverridesState.modules || {});
  delete nextMods[moduleKey];
  persistTripOverrides({ modules: nextMods });
  applySavedTripOverrides(_tripOverridesState);
  rerenderAllVisibleScreens();
  showToast(`${TRIP_MODULE_META[moduleKey]?.label || moduleKey} restaurado ao padrão`);
  return;
 }
 try { localStorage.removeItem(TRIP_OVERRIDE_KEY); localStorage.removeItem(TRIP_OVERRIDE_RECOVERY_KEY); } catch (_) {}
 idbClearTripOverrides();
 _tripOverridesState = { schemaVersion: TRIP.schemaVersion, updatedAt: '', modules: {} };
 applyAllDefaultsToMemory();
 recomputeTripMetrics();
 broadcastSyncEvent('overrides');
 rerenderAllVisibleScreens();
 showToast('Roteiro original restaurado (gastos e checks preservados)');
}

function getCurrentModuleSnapshot(mod) {
 if (mod === 'trip') return { titulo: TRIP.titulo, inicio: TRIP.inicio, fim: TRIP.fim, timezone: TRIP.timezone, orcamentoMetaBrl: ORCAMENTO_META_BRL };
 if (mod === 'dias') return deepClone(DIAS);
 if (mod === 'hoteis') return { bases: deepClone(HOTEIS), alternativas: deepClone(HOTEIS_ALT) };
 if (mod === 'reservas') return deepClone(PRE_RESERVAS);
 if (mod === 'checklist') return deepClone(CHECKLIST);
 if (mod === 'estrategias') return { saque: deepClone(SAQUE_ESTRATEGIA), malasBigTall: deepClone(MALAS_BIG_TALL), takkyubin: deepClone(TAKKYUBIN_CARDS), bagagem: deepClone(BAGAGEM_ESTRATEGIA) };
 if (mod === 'guias') return deepClone(GUIAS);
 if (mod === 'estado') return deepClone(E);
 return undefined;
}


// Lazy proxies: Secondary screens (modules/screens-extra.js)
function renderGruQuotaBox() {
 if (window.__screensLoaded) return window.__renderGruQuotaBoxImpl();
 return ensureModule('screens').then(() => window.__renderGruQuotaBoxImpl());
}
function renderRoteiro() {
 if (window.__screensLoaded) return window.__renderRoteiroImpl();
 return ensureModule('screens').then(() => { if (activeScreen === 'roteiro') window.__renderRoteiroImpl(); });
}
function openDayModal(n) {
 if (window.__screensLoaded) return window.__openDayModalImpl(n);
 return ensureModule('screens').then(() => window.__openDayModalImpl(n));
}
function renderGastos() {
 if (window.__screensLoaded) return window.__renderGastosImpl();
 return ensureModule('screens').then(() => { if (activeScreen === 'gastos') window.__renderGastosImpl(); });
}
function pushGasto(v, cat, desc, met, diaNum) {
 if (window.__screensLoaded) return window.__pushGastoImpl(v, cat, desc, met, diaNum);
 return ensureModule('screens').then(() => window.__pushGastoImpl(v, cat, desc, met, diaNum));
}
function syncQuickCategoryPills() {
 if (window.__screensLoaded) return window.__syncQuickCategoryPillsImpl();
 return ensureModule('screens').then(() => window.__syncQuickCategoryPillsImpl());
}
function openQuickGastoModal() {
 if (window.__screensLoaded) return window.__openQuickGastoModalImpl();
 return ensureModule('screens').then(() => window.__openQuickGastoModalImpl());
}
function openSuicaModal() {
 if (window.__screensLoaded) return window.__openSuicaModalImpl();
 return ensureModule('screens').then(() => window.__openSuicaModalImpl());
}
function openEditGastoModal(id) {
 if (window.__screensLoaded) return window.__openEditGastoModalImpl(id);
 return ensureModule('screens').then(() => window.__openEditGastoModalImpl(id));
}
function saveEditGasto() {
 if (window.__screensLoaded) return window.__saveEditGastoImpl();
 return ensureModule('screens').then(() => window.__saveEditGastoImpl());
}
function renderCK() {
 if (window.__screensLoaded) return window.__renderCKImpl();
 return ensureModule('screens').then(() => { if (activeScreen === 'checklist') window.__renderCKImpl(); });
}
function renderGuias() {
 if (window.__screensLoaded) return window.__renderGuiasImpl();
 return ensureModule('screens').then(() => { if (activeScreen === 'info') window.__renderGuiasImpl(); });
}

// Lazy proxies: Dados, ICS/CSV, Export/Import & GPX (modules/dados-sync.js)
function exportCalendarICS() { return window.__dadosLoaded ? window.__exportCalendarICSImpl() : ensureModule('dados').then(() => window.__exportCalendarICSImpl()); }
function exportGastosCSV() { return window.__dadosLoaded ? window.__exportGastosCSVImpl() : ensureModule('dados').then(() => window.__exportGastosCSVImpl()); }
function buildTripPackage(sel) { return window.__dadosLoaded ? window.__buildTripPackageImpl(sel) : ensureModule('dados').then(() => window.__buildTripPackageImpl(sel)); }
function exportTripPackageJSON(opts) { return window.__dadosLoaded ? window.__exportTripPackageJSONImpl(opts) : ensureModule('dados').then(() => window.__exportTripPackageJSONImpl(opts)); }
function exportBackupJSON() { return window.__dadosLoaded ? window.__exportBackupJSONImpl() : ensureModule('dados').then(() => window.__exportBackupJSONImpl()); }
function openTripImportPreview(raw) { return window.__dadosLoaded ? window.__openTripImportPreviewImpl(raw) : ensureModule('dados').then(() => window.__openTripImportPreviewImpl(raw)); }
function commitTripImport(keys, mode) { return window.__dadosLoaded ? window.__commitTripImportImpl(keys, mode) : ensureModule('dados').then(() => window.__commitTripImportImpl(keys, mode)); }
function renderTripImportPreviewBody() { if (window.__dadosLoaded) return window.__renderTripImportPreviewBodyImpl(); }
function importBackupJSON(raw) { return window.__dadosLoaded ? window.__importBackupJSONImpl(raw) : ensureModule('dados').then(() => window.__importBackupJSONImpl(raw)); }
function parseGeoJsonOrGpx(raw, name) { return window.__dadosLoaded ? window.__parseGeoJsonOrGpxImpl(raw, name) : ensureModule('dados').then(() => window.__parseGeoJsonOrGpxImpl(raw, name)); }
function handleFactoryResetBtn(b) { return window.__dadosLoaded ? window.__handleFactoryResetBtnImpl(b) : ensureModule('dados').then(() => window.__handleFactoryResetBtnImpl(b)); }
function renderDados() { return window.__dadosLoaded ? window.__renderDadosImpl() : ensureModule('dados').then(() => window.__renderDadosImpl()); }
function openDados(tab) {
 if (tab) E.dadosTab = tab;
 if (window.__dadosLoaded) return window.__openDadosImpl(tab);
 setModalOpen('dados-modal', true);
 if ($('dm-body')) $('dm-body').innerHTML = '<div class="card" style="text-align:center;color:var(--text3)">Carregando dados offline…</div>';
 return ensureModule('dados').then(() => window.__openDadosImpl(tab));
}

// ===== BOOTSTRAP & EVENTS =====
document.addEventListener('DOMContentLoaded', () => {
 applySavedTripOverrides();
 load();
 applyTheme(E.theme || 'washi');
 if (!readLocalTripOverrides()) {
  idbLoadTripOverrides().then(ov => {
   if (ov && isPlainObj(ov.modules) && Object.keys(ov.modules).length) {
    applySavedTripOverrides(ov);
    rerenderAllVisibleScreens();
   }
  });
 }
 if (_syncChannel) {
  _syncChannel.addEventListener('message', ev => {
   const d = ev?.data;
   if (!d || d.sender === _syncTabId) return;
   if (d.kind === 'overrides') {
    applySavedTripOverrides();
    rerenderAllVisibleScreens();
   } else if (d.kind === 'state') {
    load();
    applyTheme(E.theme || 'washi');
    rerenderAllVisibleScreens();
   }
  });
 }
 // Native <dialog> modular import preview controls
 const tidDlg = /** @type {HTMLDialogElement|null} */ ($('trip-import-dialog'));
 const closeTid = () => {
  _pendingImportPlan = null;
  if (!tidDlg) return;
  if (typeof tidDlg.close === 'function' && tidDlg.open) tidDlg.close();
  else tidDlg.removeAttribute('open');
 };
 if ($('btn-close-tid')) $('btn-close-tid').onclick = closeTid;
 if ($('btn-tid-cancel')) $('btn-tid-cancel').onclick = closeTid;
 if (tidDlg) {
  tidDlg.addEventListener('change', e => {
   if (e.target instanceof HTMLInputElement && e.target.name === 'tid-mode') {
    renderTripImportPreviewBody();
   }
  });
  tidDlg.addEventListener('click', e => {
   if (e.target === tidDlg) closeTid();
  });
 }
 if ($('btn-tid-apply')) {
  $('btn-tid-apply').onclick = () => {
   if (!tidDlg) return;
   const modeEl = /** @type {HTMLInputElement|null} */ (tidDlg.querySelector('input[name="tid-mode"]:checked'));
   const mode = modeEl?.value === 'replace' ? 'replace' : 'merge';
   const chosen = [...tidDlg.querySelectorAll('#tid-mod-list input[type="checkbox"]:checked')].map(el => /** @type {HTMLInputElement} */ (el).value);
   commitTripImport(chosen, mode);
  };
 }
 // WebGL context lost safety fallback for map surface
 document.addEventListener('webglcontextlost', ev => {
  const t = ev.target;
  if (t instanceof Node && $('rt-map-shell')?.contains(t)) {
   ev.preventDefault();
   if (typeof window.__resetActiveFullMap === 'function') window.__resetActiveFullMap();
   showToast('Mapa recarregado em modo leve offline');
   if (typeof renderMapCanvas === 'function') renderMapCanvas({ skipFit: true });
  }
 }, true);

 let hasSavedState = false;
 try { hasSavedState = Boolean(localStorage.getItem('j27')); } catch (_) {}
 if (!hasSavedState) { const d0 = getDia(); E.diaV = d0; E.rotDia = d0; } else { E.rotDia = E.diaV; }

 // Populate day selects
 populateDaySelects();

 updateNotifBadge();
 if (!applyHashRoute()) goTo('hoje', false);
 fetchAutoFX(false);
 ensureGuiasLoaded();

 // Prefetch lazy modules on pointerdown (~100ms before click) & idle background warmup
 document.addEventListener('pointerdown', e => {
  const t = e.target;
  if (!(t instanceof Element)) return;
  if (t.closest('#nav .nb[data-screen="roteiro"], #nav .nb[data-screen="gastos"], #nav .nb[data-screen="checklist"], #nav .nb[data-screen="info"]')) prefetchModule('screens');
  if (t.closest('#btn-rt-mode-map, [data-rt-open-map]')) prefetchModule('map');
  if (t.closest('#btn-dados, [data-open-dados]')) prefetchModule('dados');
  if (t.closest('#btn-global-search, #btn-uteis-search')) prefetchModule('search');
  if (t.closest('#hoje-meals-acc > summary')) prefetchModule('meals');
 }, { passive: true });
 $('hoje-meals-acc')?.addEventListener('toggle', e => {
  if (!e.target.open) return;
  const curD = DIAS[E.diaV - 1] || DIAS[0];
  const ml = $('meal-list');
  if (ml && ml.dataset.renderedDay !== String(curD.dia)) {
   ml.innerHTML = '<div class="card" style="text-align:center;color:var(--text3)">Carregando sugestões de refeições…</div>';
   ensureModule('meals').then(() => {
    const liveD = DIAS[E.diaV - 1] || DIAS[0];
    if (typeof window.renderHojeMeals === 'function') window.renderHojeMeals(liveD);
   });
  }
 });
 if (typeof requestIdleCallback === 'function' && !(navigator.connection && navigator.connection.saveData)) {
  requestIdleCallback(() => prefetchModule('screens'), { timeout: 3500 });
 }


 // Method buttons sync
 document.querySelectorAll('.method-wrap[data-target]').forEach(wrap => {
  const prop = wrap.dataset.target;
  wrap.addEventListener('click', e => {
   const btn = e.target.closest('.mbtn');
   if (!btn) return;
   E[prop] = btn.dataset.met;
   wrap.querySelectorAll('.mbtn').forEach(b => {
    const act = b === btn;
    b.classList.toggle('active', act);
    b.setAttribute('aria-pressed', String(act));
   });
  });
 });

 // Bottom nav
 $('nav').addEventListener('click', e => { const btn = e.target.closest('.nb'); if (btn) goTo(btn.dataset.screen); });
 window.addEventListener('hashchange', applyHashRoute);

 // Header controls
 $('btn-dados').onclick = () => openDados();

// Lazy proxies: Search & QA (modules/search-qa.js)
function answerTabiQuestion(rawQ) {
 if (window.__searchLoaded) return window.__answerTabiQuestionImpl(rawQ);
 return { isGeneric: true, html: '', bind: null };
}
function runGlobalSearch(raw) {
 return ensureModule('search').then(() => window.__runGlobalSearchImpl(raw));
}
const openGlobalSearch = (q = '') => {
 setModalOpen('global-search-modal', true);
 if (typeof q === 'string' && q && $('gs-input')) $('gs-input').value = q;
 else if (typeof q === 'string' && q === '' && $('gs-input') && document.activeElement?.id === 'btn-uteis-search') $('gs-input').value = '';
 ensureModule('search').then(() => window.__openGlobalSearchImpl(q));
 setTimeout(() => $('gs-input')?.focus(), 60);
};
 window.openGlobalSearchWithQuery = openGlobalSearch;
 $('btn-global-search').onclick = () => openGlobalSearch();
 $('btn-close-gs').onclick = () => setModalOpen('global-search-modal', false);
 $('global-search-bg').onclick = () => setModalOpen('global-search-modal', false);
 $('gs-input').addEventListener('input', e => runGlobalSearch(e.target.value));
 $('gs-hints').addEventListener('click', e => {
  const b = e.target.closest('[data-gs-q]');
  if (!b) return;
  $('gs-input').value = b.dataset.gsQ;
  runGlobalSearch(b.dataset.gsQ);
 });
 $('gs-results').addEventListener('click', e => {
  const dBtn = e.target.closest('[data-gs-dia]');
  if (dBtn) {
   const dn = Number(dBtn.dataset.gsDia);
   setModalOpen('global-search-modal', false);
   E.rotDia = dn;
   setSelectedDia(dn);
   goTo('roteiro');
   return;
  }
  const hBtn = e.target.closest('[data-gs-hotel-jp]');
  if (hBtn) {
   copyTextOffline(hBtn.dataset.gsHotelJp, `Endereço de ${hBtn.dataset.gsHotelName} copiado`);
   return;
  }
  const pBtn = e.target.closest('[data-gs-phrase-jp]');
  if (pBtn) {
   setModalOpen('global-search-modal', false);
   openPhraseModal(pBtn.dataset.gsPhrasePt, pBtn.dataset.gsPhraseJp, pBtn.dataset.gsPhraseRm);
   return;
  }
  const cBtn = e.target.closest('[data-gs-ck]');
  if (cBtn) {
   setModalOpen('global-search-modal', false);
   goTo('checklist');
  }
 });
 $('btn-theme-toggle').onclick = () => {
  const next = E.theme === 'washi' ? 'sumi' : 'washi';
  applyTheme(next); save();
  if (activeScreen === 'info') renderGuias();
  if (activeScreen === 'roteiro' && routeViewMode === 'map' && typeof renderMapCanvas === 'function') {
   renderMapCanvas({ skipFit: true });
  }
  showToast(next === 'washi' ? 'Tema Washi (papel claro)' : 'Tema Sumi (nanquim escuro)');
 };
 $('btn-notif').onclick = openNotifications;
 $('btn-open-day-picker').onclick = openDayPicker;
 $('hdr-prev').onclick = e => { e.stopPropagation(); if (E.diaV > 1) setSelectedDia(E.diaV - 1); };
 $('hdr-next').onclick = e => { e.stopPropagation(); if (E.diaV < 21) setSelectedDia(E.diaV + 1); };

 // Day picker modal
 $('day-picker-bg').onclick = () => setModalOpen('day-picker-modal', false);
 $('btn-close-day-picker').onclick = () => setModalOpen('day-picker-modal', false);
 $('day-picker-body').addEventListener('click', e => {
  const b = e.target.closest('[data-pick-dia]');
  if (!b) return;
  setModalOpen('day-picker-modal', false);
  setSelectedDia(Number(b.dataset.pickDia));
 });

 // Notifications modal
 $('notif-modal-bg').onclick = () => setModalOpen('notif-modal', false);
 $('notif-modal-body').addEventListener('click', async e => {
  if (e.target.closest('[data-notif-close]')) { setModalOpen('notif-modal', false); return; }
  const go = e.target.closest('[data-notif-go]');
  if (go) {
   setModalOpen('notif-modal', false);
   if (go.dataset.notifGo === 'reservas') openDados('reservas');
   else { E.ckCat = 'Pendentes'; goTo('checklist'); }
   return;
  }
  if (e.target.closest('[data-notif-permission]')) {
   try { const res = await Notification.requestPermission(); showToast(res === 'granted' ? 'Lembretes ativados' : 'Permissão não concedida'); openNotifications(); }
   catch (_) { showToast('Não suportado neste navegador'); }
  }
 });

 // Desktop brand wordmark & scrolled header separation
 if ($('btn-brand-home')) {
  $('btn-brand-home').onclick = () => { goTo('hoje'); window.scrollTo({top: 0, behavior: 'smooth'}); };
 }
 const syncScrolledHdr = () => document.body.classList.toggle('is-scrolled', window.scrollY > 12);
 syncScrolledHdr();
 window.addEventListener('scroll', syncScrolledHdr, {passive: true});

 // Hoje interactions
 $('btn-toggle-completed').onclick = () => { showCompletedSteps = !showCompletedSteps; renderHoje(); };
 $('btn-hoje-ver-roteiro').onclick = () => { E.rotDia = E.diaV; goTo('roteiro'); };
 $('ver-mais').onclick = toggleDetail;
 // Hoje swipe gesture (1-hand left/right day switching)
 let swX = 0, swY = 0, swActive = false;
 $('s-hoje').addEventListener('touchstart', e => {
  if (e.touches.length !== 1 || getOpenModal()) { swActive = false; return; }
  const t = e.target;
  if (t.closest('input,textarea,select')) { swActive = false; return; }
  swX = e.touches[0].clientX;
  swY = e.touches[0].clientY;
  swActive = true;
 }, {passive: true});
 $('s-hoje').addEventListener('touchend', e => {
  if (!swActive || !e.changedTouches.length) return;
  swActive = false;
  const dx = e.changedTouches[0].clientX - swX;
  const dy = e.changedTouches[0].clientY - swY;
  if (Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 1.6) {
   if (dx < 0 && E.diaV < 21) { setSelectedDia(E.diaV + 1); showToast(`Dia ${E.diaV} · ${DIAS[E.diaV - 1].base}`); }
   else if (dx > 0 && E.diaV > 1) { setSelectedDia(E.diaV - 1); showToast(`Dia ${E.diaV} · ${DIAS[E.diaV - 1].base}`); }
  }
 }, {passive: true});

 // Hoje interactions (both pending & collapsed completed lists)
 const handleCronClick = e => {
  const btn = e.target.closest('[data-cron-key]');
  if (!btn) return;
  const k = btn.dataset.cronKey;
  E.cronCheck[k] = !E.cronCheck[k];
  save(); renderHoje();
  showToast(E.cronCheck[k] ? 'Etapa concluída' : 'Etapa reaberta');
 };
 $('cronograma').addEventListener('click', handleCronClick);
 $('cronograma-done').addEventListener('click', handleCronClick);
 $('hoje-extra').addEventListener('click', e => {
  const smart = e.target.closest('[data-smart-go]');
  if (!smart) return;
  const dest = smart.dataset.smartGo;
  if (dest === 'reservas') openDados('reservas');
  else if (dest === 'checklist') { E.ckCat = 'Pendentes'; goTo('checklist'); }
  else if (dest === 'roteiro') { E.rotDia = E.diaV; goTo('roteiro'); }
  else if (dest === 'gastos') goTo('gastos');
 });

 // Roteiro interactions
 $('rt-mode-bar')?.addEventListener('click', e => {
  const b = e.target.closest('[data-rt-mode]');
  if (!b) return;
  const m = b.dataset.rtMode;
  if (m === 'map') { mapSelectedStop = null; setRoteiroMode('map'); }
  else { setRoteiroMode('day'); }
 });
 window.addEventListener('resize', () => {
  if (activeScreen === 'roteiro' && routeViewMode === 'map') {
   if (typeof syncMapViewportMetrics === 'function') syncMapViewportMetrics();
   if (typeof window.__invalidateActiveFullMap === 'function') window.__invalidateActiveFullMap();
  }
 });
 $('city-chips').addEventListener('click', e => {
  const chip = e.target.closest('.chip[data-city]');
  if (chip) { E.cityF = chip.dataset.city; renderRoteiro(); }
 });
 $('roteiro-body').addEventListener('click', e => {
  const openDadosBtn = e.target.closest('[data-open-dados]');
  if (openDadosBtn) { openDados(openDadosBtn.dataset.openDados || 'reservas'); return; }
  const openMapBtn = e.target.closest('[data-rt-open-map]');
  if (openMapBtn) {
   const dn = Number(openMapBtn.dataset.rtOpenMap);
   mapFilterDia = dn; mapHighlightDia = dn; mapSelectedStop = null;
   setRoteiroMode('map');
   return;
  }
  const sd = e.target.closest('[data-rt-dia]');
  if (sd) { setSelectedDia(Number(sd.dataset.rtDia)); $('roteiro-body').scrollIntoView({block: 'start'}); return; }
  if (e.target.closest('[data-rt-detail]')) { openDayModal(E.rotDia); return; }
  if (e.target.closest('[data-rt-wx]')) { const dd = DIAS[E.rotDia - 1]; if (dd) loadWx(dd, true); return; }
  const card = e.target.closest('.day-card, [data-modal-dia]');
  if (card) openDayModal(Number(card.dataset.modalDia));
 });

 // Gastos interactions
 $('btn-gx-quick-open').onclick = openQuickGastoModal;
 $('btn-add-gasto').onclick = () => {
  const v = parseInt($('gv').value, 10);
  if (!Number.isFinite(v) || v <= 0) { setFieldError('gv', 'gv-err', 'Informe um valor maior que ¥ 0.'); $('gv').focus(); return; }
  setFieldError('gv', 'gv-err', '');
  pushGasto(v, $('gcat').value, $('gdesc').value, E.met, Number($('gdia').value) || getTargetLogastoDia());
  $('gv').value = ''; $('gdesc').value = ''; updateLiveBrlPreview('gv', 'gv-brl-preview');
 };
 $('btn-add-gasto-modal').onclick = () => {
  const v = parseInt($('mgv').value, 10);
  if (!Number.isFinite(v) || v <= 0) { setFieldError('mgv', 'mgv-err', 'Informe um valor maior que ¥ 0.'); $('mgv').focus(); return; }
  setFieldError('mgv', 'mgv-err', '');
  pushGasto(v, $('mgcat').value, $('mgdesc').value, E.mmet, Number($('mg-dia').value) || getTargetLogastoDia());
  $('mgv').value = ''; $('mgdesc').value = ''; updateLiveBrlPreview('mgv', 'mgv-brl-preview');
  setModalOpen('gasto-modal', false);
 };
 $('mg-dia').onchange = () => {
  const d = DIAS.find(x => x.dia === Number($('mg-dia').value));
  $('mg-dia-hint').textContent = d ? `Dia ${d.dia} · ${formatDiaDate(d.dia)} · ${d.base}` : 'Escolha o dia.';
 };
 $('mgcat').onchange = syncQuickCategoryPills;
 document.querySelector('.quick-category-row').addEventListener('click', e => {
  const btn = e.target.closest('[data-quick-cat]');
  if (!btn) return;
  $('mgcat').value = btn.dataset.quickCat;
  syncQuickCategoryPills();
 });

 // Live BRL preview + quick yen buttons
 [['gv', 'gv-brl-preview', 'gv-err'], ['mgv', 'mgv-brl-preview', 'mgv-err'], ['egv', 'egv-brl-preview', 'egv-err'], ['suica-val', 'suica-brl-preview', 'suica-err']].forEach(([inpId, prevId, errId]) => {
  $(inpId).addEventListener('input', () => {
   if (Number($(inpId).value) > 0) setFieldError(inpId, errId, '');
   updateLiveBrlPreview(inpId, prevId);
  });
 });
 document.querySelectorAll('.quick-yen-row[data-yen-target]').forEach(row => {
  row.addEventListener('click', e => {
   const btn = e.target.closest('[data-yen]');
   if (!btn) return;
   const inp = $(row.dataset.yenTarget);
   inp.value = btn.dataset.yen;
   inp.dispatchEvent(new Event('input', {bubbles: true}));
   inp.focus();
  });
 });

 // Suica recharge modal
 $('btn-close-suica').onclick = () => setModalOpen('suica-modal', false);
 $('suica-modal-bg').onclick = () => setModalOpen('suica-modal', false);
 $('btn-save-suica').onclick = () => {
  const val = parseInt($('suica-val').value, 10);
  if (!Number.isFinite(val) || val <= 0) { setFieldError('suica-val', 'suica-err', 'Informe um valor válido em ienes.'); $('suica-val').focus(); return; }
  E.suicaSaldo = Math.max(0, Number(E.suicaSaldo || 0) + val);
  E.suicaLastNote = `Última recarga: +${yenOnly(val)} (D${E.diaV})`;
  save();
  setModalOpen('suica-modal', false);
  renderGastos();
  showToast(`Recarga Suica registrada (+${yenOnly(val)})`);
 };

 // Converter & manual FX
 $('cjpy').oninput = () => { const v = parseFloat($('cjpy').value) || 0; $('cbrl').value = v > 0 ? (v * TAXA).toFixed(2) : ''; updateConvJpRead(v); };
 $('cbrl').oninput = () => { const v = parseFloat($('cbrl').value) || 0; const j = v > 0 ? Math.round(v / TAXA) : 0; $('cjpy').value = j > 0 ? String(j) : ''; updateConvJpRead(j); };
 $('btn-swap-conv').onclick = () => { const j = $('cjpy').value, b = $('cbrl').value; const nj = b ? Math.round(parseFloat(b) / TAXA) : 0; $('cjpy').value = nj > 0 ? String(nj) : ''; $('cbrl').value = j ? (parseFloat(j) * TAXA).toFixed(2) : ''; updateConvJpRead(nj); };
 $('btn-refresh-taxa').onclick = () => fetchAutoFX(true);
 $('btn-edit-taxa').onclick = () => {
  const box = $('rate-edit-box'), show = box.classList.contains('is-hidden');
  box.classList.toggle('is-hidden', !show);
  $('btn-edit-taxa').setAttribute('aria-expanded', String(show));
  if (show) { $('inp-manual-taxa').value = TAXA.toFixed(4); $('inp-manual-taxa').focus(); }
 };
 $('btn-cancel-taxa').onclick = () => { $('rate-edit-box').classList.add('is-hidden'); $('btn-edit-taxa').setAttribute('aria-expanded', 'false'); };
 $('btn-save-taxa').onclick = () => {
  const parsed = parseFloat(String($('inp-manual-taxa').value || '').replace(',', '.'));
  if (Number.isFinite(parsed) && parsed > 0 && parsed < 2) {
   setFieldError('inp-manual-taxa', 'taxa-err', '');
   E.fxManual = true;
   applyFXRate(parsed, 'manual salvo', '', true);
   $('rate-edit-box').classList.add('is-hidden');
  } else {
   setFieldError('inp-manual-taxa', 'taxa-err', 'Informe uma taxa entre 0,0001 e 1,9999.');
  }
 };

 // History filters & delete/undo with Suica reconciliation
 $('btn-toggle-hist').onclick = () => { E.allHist = !E.allHist; renderGastos(); };
 $('hist-cat-filters').addEventListener('click', e => {
  if (e.target.closest('[data-hist-clear]')) { E.histCatF = 'Todas'; E.histMetF = 'Todos'; E.histOnlyDay = false; renderGastos(); return; }
  if (e.target.closest('[data-hist-day]')) { E.histOnlyDay = !E.histOnlyDay; renderGastos(); }
 });
 $('hist-cat-filters').addEventListener('change', e => {
  const sel = e.target.closest('[data-hist-sel]');
  if (!sel) return;
  if (sel.dataset.histSel === 'met') E.histMetF = sel.value; else E.histCatF = sel.value;
  renderGastos();
 });

 let lastDeletedGasto = null;
 $('hist-list').addEventListener('click', e => {
  const edit = e.target.closest('[data-edit-gasto]');
  if (edit) { openEditGastoModal(edit.dataset.editGasto); return; }
  const del = e.target.closest('[data-del-gasto]');
  if (!del) return;
  const removed = E.gastos.find(x => x.id === del.dataset.delGasto);
  if (!removed) return;
  lastDeletedGasto = removed;
  E.gastos = E.gastos.filter(x => x.id !== del.dataset.delGasto);
  if (removed.met === 'suica') E.suicaSaldo = Number(E.suicaSaldo || 0) + Number(removed.v || 0);
  save(); renderGastos(); updateNotifBadge();
  const tEl = $('toast');
  tEl.innerHTML = 'Gasto removido <button type="button" id="btn-undo-del" class="toast-undo-btn">Desfazer</button>';
  tEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => tEl.classList.remove('show'), 4500);
  $('btn-undo-del').onclick = () => {
   if (!lastDeletedGasto) return;
   E.gastos.push(lastDeletedGasto);
   if (lastDeletedGasto.met === 'suica') E.suicaSaldo = Math.max(0, Number(E.suicaSaldo || 0) - Number(lastDeletedGasto.v || 0));
   lastDeletedGasto = null;
   save(); renderGastos(); updateNotifBadge();
   showToast('Gasto restaurado');
  };
 });

 $('btn-save-edit-gasto').onclick = saveEditGasto;
 $('btn-close-gasto').onclick = () => setModalOpen('gasto-modal', false);
 $('gasto-modal-bg').onclick = () => setModalOpen('gasto-modal', false);
 $('btn-close-edit-gasto').onclick = () => setModalOpen('edit-gasto-modal', false);
 $('edit-gasto-modal-bg').onclick = () => setModalOpen('edit-gasto-modal', false);

 // Checklist interactions
 let ckResetTimer = null;
 $('btn-ck-reset').onclick = () => {
  const b = $('btn-ck-reset');
  if (!b.classList.contains('confirming')) {
   b.classList.add('confirming'); b.textContent = 'Confirmar zerar?';
   clearTimeout(ckResetTimer);
   ckResetTimer = setTimeout(() => { b.classList.remove('confirming'); b.innerHTML = svgIcon('refresh', 'ui-ico-sm') + '<span>Reiniciar</span>'; }, 4000);
   return;
  }
  clearTimeout(ckResetTimer); b.classList.remove('confirming'); b.innerHTML = svgIcon('refresh', 'ui-ico-sm') + '<span>Reiniciar</span>';
  E.ck = {}; save(); renderCK(); updateNotifBadge(); showToast('Checklist zerado');
 };
 $('ck-list').addEventListener('click', e => {
  const delBtn = e.target.closest('[data-del-ck]');
  if (delBtn) {
   const name = delBtn.dataset.delCk;
   E.customCk = (E.customCk || []).filter(x => x.item !== name);
   delete E.ck[name]; save(); renderCK(); updateNotifBadge(); showToast('Item removido'); return;
  }
  const item = e.target.closest('.ck-item');
  if (!item) return;
  const c = getFilteredCK()[Number(item.dataset.ckIdx)];
  if (!c) return;
  E.ck[c.item] = !E.ck[c.item]; save(); renderCK(); updateNotifBadge();
 });
 $('btn-close-add-ck').onclick = () => setModalOpen('add-ck-modal', false);
 $('add-ck-modal-bg').onclick = () => setModalOpen('add-ck-modal', false);
 $('btn-save-add-ck').onclick = () => {
  const name = String($('ck-new-item').value || '').trim();
  if (!name) { $('ck-new-err').classList.remove('is-hidden'); $('ck-new-item').focus(); return; }
  if (getAllCK().some(x => x.item.toLowerCase() === name.toLowerCase())) { showToast('Item já existe'); return; }
  E.customCk.push({item: name, cat: $('ck-new-cat').value, pri: 'Essencial', qtd: '1 un', ico: 'doc', momento: $('ck-new-momento').value, desc: String($('ck-new-desc').value || '').trim() || 'Item personalizado', custom: true});
  save(); setModalOpen('add-ck-modal', false); renderCK(); updateNotifBadge(); showToast('Item adicionado');
 };

 // Info / Úteis interactions
 $('info-guias').addEventListener('keydown', e => {
  if (e.target && e.target.id === 'tr-quick-inp' && e.key === 'Enter') {
   e.preventDefault();
   const txt = String(e.target.value || '').trim();
   const url = `https://translate.google.com/?sl=pt&tl=ja&text=${encodeURIComponent(txt)}&op=translate`;
   window.open(url, '_blank', 'noopener,noreferrer');
  }
 });
 $('info-guias').addEventListener('click', e => {
  if (e.target.closest('#btn-uteis-search')) {
   if ($('gs-input')) $('gs-input').value = '';
   window.openGlobalSearchWithQuery?.('');
   return;
  }
  const uq = e.target.closest('[data-uteis-q]');
  if (uq) {
   window.openGlobalSearchWithQuery?.(uq.dataset.uteisQ || '');
   return;
  }
  const tb = e.target.closest('[data-info-tab]');
  if (tb) { E.infoTab = tb.dataset.infoTab; save(); renderGuias(); return; }
  const resBtn = e.target.closest('[data-toggle-res]');
  if (resBtn) {
   const k = resBtn.dataset.toggleRes;
   const m = computeSmartMetrics();
   const rObj = m.reservasOrdenadas.find(x => x.key === k);
   const nextSt = cycleResStatus(k, rObj);
   save(); renderGuias(); updateNotifBadge();
   showToast(`Status: ${RES_STATUS_META[nextSt].label}`);
   return;
  }
  const sp = e.target.closest('[data-speak-phrase]');
  if (sp) { const fr = GUIAS.frases_jp[Number(sp.dataset.speakPhrase)]; if (fr) speakJP(fr.jp); return; }
  const sh = e.target.closest('[data-show-phrase]');
  if (sh) { const fr = GUIAS.frases_jp[Number(sh.dataset.showPhrase)]; if (fr) openPhraseModal(fr.pt, fr.jp, fr.romaji); return; }
  const stk = e.target.closest('[data-show-takkyubin]');
  if (stk) { const tk = TAKKYUBIN_CARDS[Number(stk.dataset.showTakkyubin)]; if (tk) openPhraseModal(`Takkyubin · ${tk.dia} (${tk.rota})`, tk.jp, `${tk.hotel} · ${tk.checkin}`); return; }
  const sptk = e.target.closest('[data-speak-takkyubin]');
  if (sptk) { const tk = TAKKYUBIN_CARDS[Number(sptk.dataset.speakTakkyubin)]; if (tk) speakJP(tk.jp); return; }
  const trBtn = e.target.closest('[data-tr-dir]');
  if (trBtn) {
   const txt = String($('tr-quick-inp')?.value || '').trim();
   const dir = trBtn.dataset.trDir;
   if (dir === 'speak') {
    if (!txt) { showToast('Digite um texto em japonês para ouvir'); $('tr-quick-inp')?.focus(); return; }
    speakJP(txt);
    return;
   }
   const [sl, tl] = dir === 'ja-pt' ? ['ja', 'pt'] : ['pt', 'ja'];
   const url = `https://translate.google.com/?sl=${sl}&tl=${tl}&text=${encodeURIComponent(txt)}&op=translate`;
   window.open(url, '_blank', 'noopener,noreferrer');
   return;
  }
  const ht = e.target.closest('[data-show-hotel-jp]');
  if (ht) { const h = HOTEIS[Number(ht.dataset.showHotelJp)]; if (h) openPhraseModal(`Táxi · ${h.nome}`, `${h.jpName}\n${h.jpAddr}`, h.end); return; }
  const od = e.target.closest('[data-open-dados]');
  if (od) { openDados(od.dataset.openDados || 'reservas'); return; }
  const ua = e.target.closest('[data-ut-action]');
  if (ua) {
   if (ua.dataset.utAction === 'export-json') exportBackupJSON();
   else if (ua.dataset.utAction === 'export-csv') exportGastosCSV();
   else if (ua.dataset.utAction === 'export-pdf') window.print();
   else if (ua.dataset.utAction === 'factory-reset') handleFactoryResetBtn(ua);
   return;
  }
  const cp = e.target.closest('[data-copy-phrase]');
  if (cp) { copyTextOffline(cp.dataset.copyPhrase, 'Texto em japonês copiado'); return; }
  const acc = e.target.closest('[data-acc]');
  if (acc && acc.nextElementSibling) {
   const open = acc.nextElementSibling.classList.toggle('open');
   acc.setAttribute('aria-expanded', String(open));
  }
 });

 // Photo viewer modal controls
 $('photo-viewer-bg').onclick = () => setModalOpen('photo-viewer-modal', false);
 $('btn-close-pv').onclick = () => setModalOpen('photo-viewer-modal', false);
 $('btn-pv-close-ok').onclick = () => setModalOpen('photo-viewer-modal', false);
 $('btn-pv-set-cover').onclick = () => {
  if (!photoViewerCurrentId) return;
  const m = String(photoViewerCurrentId.scope || '').match(/^dia-(\d+)$/);
  if (!m) return;
  const dn = m[1];
  E.dayCovers = E.dayCovers || {};
  if (E.dayCovers[dn] === photoViewerCurrentId.id) {
   delete E.dayCovers[dn];
   showToast(`Capa personalizada removida do D${dn}`);
  } else {
   E.dayCovers[dn] = photoViewerCurrentId.id;
   showToast(`Definida como capa do Dia ${dn}`);
  }
  save();
  setModalOpen('photo-viewer-modal', false);
  if (activeScreen === 'roteiro' && E.rotDia === Number(dn)) loadDayLandmarkPhoto(Number(dn));
 };
 $('btn-pv-delete').onclick = async () => {
  if (!photoViewerCurrentId) return;
  const {id, containerId, scope} = photoViewerCurrentId;
  await idbDeletePhoto(id);
  photoViewerCurrentId = null;
  setModalOpen('photo-viewer-modal', false);
  renderPhotoGridInto(containerId, scope);
  showToast('Imagem removida');
 };

 // Dados modal & Phrase modal & Day modal close
 $('btn-close-dados').onclick = () => setModalOpen('dados-modal', false);
 $('day-modal-bg').onclick = () => setModalOpen('day-modal', false);
 $('btn-close-phrase').onclick = () => setModalOpen('phrase-modal', false);
 $('phrase-modal-bg').onclick = () => setModalOpen('phrase-modal', false);
 $('btn-copy-phrase-modal').onclick = () => copyTextOffline($('phrase-modal-jp').textContent, 'Texto em japonês copiado');
 $('btn-speak-phrase-modal').onclick = () => speakJP($('phrase-modal-jp').textContent);
 $('dm-body').addEventListener('click', e => {
  const tab = e.target.closest('.dados-tab[data-dados-tab]');
  if (tab) { E.dadosTab = tab.dataset.dadosTab; renderDados(); $('dados-modal').scrollTop = 0; return; }
  const resBtn = e.target.closest('[data-toggle-res]');
  if (resBtn) {
   const k = resBtn.dataset.toggleRes;
   const m = computeSmartMetrics();
   const rObj = m.reservasOrdenadas.find(x => x.key === k);
   const nextSt = cycleResStatus(k, rObj);
   save(); renderDados(); updateNotifBadge();
   if (activeScreen === 'roteiro') renderRoteiro();
   if (activeScreen === 'checklist') renderCK();
   if (activeScreen === 'info') renderGuias();
   showToast(`Status: ${RES_STATUS_META[nextSt].label}`);
   return;
  }
  const stk = e.target.closest('[data-show-takkyubin]');
  if (stk) { const tk = TAKKYUBIN_CARDS[Number(stk.dataset.showTakkyubin)]; if (tk) openPhraseModal(`Takkyubin · ${tk.dia} (${tk.rota})`, tk.jp, `${tk.hotel} · ${tk.checkin}`); return; }
  const sptk = e.target.closest('[data-speak-takkyubin]');
  if (sptk) { const tk = TAKKYUBIN_CARDS[Number(sptk.dataset.speakTakkyubin)]; if (tk) speakJP(tk.jp); return; }
  const cph = e.target.closest('[data-copy-phrase]');
  if (cph) { copyTextOffline(cph.dataset.copyPhrase, 'Texto em japonês copiado'); return; }
  const cp = e.target.closest('[data-copy-jp]');
  if (cp) copyTextOffline(cp.dataset.copyJp, 'Endereço em japonês copiado');
 });

 // WAI-ARIA keyboard navigation across all tablists (#nav, .inf-tabs, .dados-tabs)
 document.addEventListener('keydown', e => {
  const tab = e.target.closest?.('[role="tab"]');
  if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
   const list = tab.closest('[role="tablist"]');
   if (list) {
    const tabs = [...list.querySelectorAll('[role="tab"]:not([disabled])')];
    const idx = tabs.indexOf(tab);
    if (idx >= 0 && tabs.length > 1) {
     e.preventDefault();
     const nextIdx = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
     const nextTab = tabs[nextIdx];
     nextTab.click();
     requestAnimationFrame(() => {
      // Re-query if container re-rendered (e.g. .inf-tabs / .dados-tabs)
      const sel = nextTab.dataset.screen ? `#nav [data-screen="${nextTab.dataset.screen}"]`
       : nextTab.dataset.infoTab ? `[data-info-tab="${nextTab.dataset.infoTab}"]`
       : nextTab.dataset.dadosTab ? `[data-dados-tab="${nextTab.dataset.dadosTab}"]` : null;
      (sel ? document.querySelector(sel) : nextTab)?.focus();
     });
     return;
    }
   }
  }
  if (e.key === 'Escape') {
   const openModal = getOpenModal();
   if (openModal) setModalOpen(openModal.id, false);
   else if (!$('rate-edit-box').classList.contains('is-hidden')) { $('rate-edit-box').classList.add('is-hidden'); $('btn-edit-taxa').setAttribute('aria-expanded', 'false'); }
   return;
  }
  if (activeScreen === 'hoje' && !getOpenModal()) {
   const tag = (document.activeElement?.tagName || '').toLowerCase();
   if (['input', 'textarea', 'select'].includes(tag)) return;
   if (e.key === 'ArrowLeft' && E.diaV > 1) setSelectedDia(E.diaV - 1);
   else if (e.key === 'ArrowRight' && E.diaV < 21) setSelectedDia(E.diaV + 1);
  }
 });

 // Header retrátil no scroll (estilo Instagram)
 let lastScrollY = window.scrollY || 0;
 let scrollTicking = false;
 window.addEventListener('scroll', () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
   const y = Math.max(0, window.scrollY || 0);
   const hdr = $('hdr');
   if (hdr) {
    if (window.innerWidth >= 960) hdr.classList.remove('hdr-hidden');
    else if (y < 48 || y < lastScrollY - 6) hdr.classList.remove('hdr-hidden');
    else if (y > lastScrollY + 10 && y > 64) hdr.classList.add('hdr-hidden');
   }
   lastScrollY = y;
   scrollTicking = false;
  });
 }, {passive: true});

 // Deslizar horizontal na aba Roteiro para trocar de dia
 const rtScreen = $('s-roteiro');
 if (rtScreen) {
  let sx = 0, sy = 0, swiping = false;
  rtScreen.addEventListener('touchstart', e => {
   if (e.touches.length !== 1 || routeViewMode !== 'day') { swiping = false; return; }
   if (e.target.closest('#rt-map-shell, .leaflet-container, input, textarea, select')) { swiping = false; return; }
   sx = e.touches[0].clientX;
   sy = e.touches[0].clientY;
   swiping = true;
  }, {passive: true});
  rtScreen.addEventListener('touchend', e => {
   if (!swiping || !e.changedTouches.length) return;
   swiping = false;
   const dx = e.changedTouches[0].clientX - sx;
   const dy = e.changedTouches[0].clientY - sy;
   if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
   if (dx < 0 && E.diaV < 21) setSelectedDia(E.diaV + 1);
   else if (dx > 0 && E.diaV > 1) setSelectedDia(E.diaV - 1);
  }, {passive: true});
 }

 // Animação suave de minimizar ao fechar "apps" na aba Úteis + botão X flutuante embaixo
 const closeOpenInfoApp = det => {
  if (!det || !det.open || det.classList.contains('app-closing')) return;
  det.classList.add('app-closing');
  $('btn-app-close-fab')?.classList.add('is-hidden');
  setTimeout(() => {
   det.classList.remove('app-closing');
   det.open = false;
  }, 210);
 };
 $('info-guias')?.addEventListener('click', e => {
  const sum = e.target.closest('details.hoje-extras-acc[open] > summary');
  if (sum) {
   e.preventDefault();
   closeOpenInfoApp(sum.parentElement);
  }
 });
 $('info-guias')?.addEventListener('toggle', e => {
  const det = e.target;
  if (!det || !det.matches('details.hoje-extras-acc')) return;
  const anyOpen = Boolean($('info-guias')?.querySelector('details.hoje-extras-acc[open]'));
  $('btn-app-close-fab')?.classList.toggle('is-hidden', !anyOpen);
 }, true);
 $('btn-app-close-fab').onclick = () => {
  const openDet = document.querySelector('.screen.active details.hoje-extras-acc[open], .screen.active details.ck-bag-group[open]');
  if (openDet) closeOpenInfoApp(openDet);
  else $('btn-app-close-fab').classList.add('is-hidden');
 };

 
 document.addEventListener('click', e => {
  const pb = e.target.closest('#s-hoje .board-time-row .plat-box');
  if (pb) {
   const ra = $('hoje-rail-acc');
   if (ra) {
    ra.open = true;
    $('btn-app-close-fab')?.classList.remove('is-hidden');
   }
   return;
  }
  const rSum = e.target.closest('#hoje-rail-acc[open] > summary');
  if (rSum) {
   e.preventDefault();
   closeOpenInfoApp($('hoje-rail-acc'));
  }
 });

 
 document.addEventListener('click', e => {
  if (e.target.closest('#s-hoje .board-time-row .board-clock-col:first-child')) {
   const ca = $('hoje-cron-acc');
   if (ca) { ca.open = true; $('btn-app-close-fab')?.classList.remove('is-hidden'); }
   return;
  }
  if (e.target.closest('#btn-hoje-open-meals')) {
   const ma = $('hoje-meals-acc');
   if (ma) { ma.open = true; $('btn-app-close-fab')?.classList.remove('is-hidden'); }
   return;
  }
  const openHojeSum = e.target.closest('#hoje-cron-acc[open] > summary, #hoje-meals-acc[open] > summary, #hoje-planb-acc[open] > summary');
  if (openHojeSum) {
   e.preventDefault();
   closeOpenInfoApp(openHojeSum.parentElement);
   return;
  }
  if (e.target.closest('#btn-undo-prev-step')) {
   const d = DIAS[E.diaV - 1] || DIAS[0];
   for (let i = (d.cron || []).length - 1; i >= 0; i--) {
    const k = d.dia + '-' + i;
    if (E.cronCheck[k]) {
     delete E.cronCheck[k];
     save();
     renderHoje();
     showToast('Etapa anterior reaberta');
     break;
    }
   }
  }
 });

 
 $('hoje-planb-acc')?.addEventListener('toggle', () => {
  const pb = $('hoje-planb-acc');
  if (!pb) return;
  $('btn-app-close-fab')?.classList.toggle('is-hidden', !pb.open);
  if (pb.open) {
   pb.querySelectorAll('#hoje-smart-alerts > div, #hoje-extra > div').forEach((card, i) => {
    if (!card.querySelector('.sa-dismiss-btn') && !card.querySelector('button')) {
     const b = document.createElement('button');
     b.type = 'button';
     b.className = 'sa-dismiss-btn';
     b.title = 'Marcar como visto';
     b.innerHTML = svgIcon('check', 'ui-ico-sm');
     b.onclick = () => { card.style.display = 'none'; showToast('Alerta marcado como visto'); };
     card.appendChild(b);
    }
   });
  }
 });

 
 document.addEventListener('toggle', e => {
  const det = e.target;
  if (!det || !det.matches('#s-gastos details.hoje-extras-acc, #s-roteiro details.hoje-extras-acc, #s-checklist details.ck-bag-group')) return;
  const anyOpen = Boolean(document.querySelector('.screen.active details.hoje-extras-acc[open], .screen.active details.ck-bag-group[open]'));
  $('btn-app-close-fab')?.classList.toggle('is-hidden', !anyOpen);
 }, true);
 document.addEventListener('click', e => {
  const sum = e.target.closest('#s-gastos details.hoje-extras-acc[open] > summary, #s-roteiro details.hoje-extras-acc[open] > summary, #s-checklist details.ck-bag-group[open] > summary');
  if (sum) {
   e.preventDefault();
   closeOpenInfoApp(sum.parentElement);
  }
 });

 window.addEventListener('offline', () => showToast('Modo offline ativo (dados locais preservados)'));

 if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
  window.addEventListener('load', () => {
   navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(() => {});
  });
 }
});

// ===== ADVANCED JS ENGINE (Haptics, Web Audio, Voice, Wake Lock, Battery, Web Share, Tax-Free, PWA Update) =====
(function initAdvancedFeatures() {
 const haptic = (ms = 12) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {} };
 const playStampSound = () => {
  try {
   const AC = window.AudioContext || window.webkitAudioContext;
   if (!AC) return;
   const ctx = new AC();
   const osc = ctx.createOscillator();
   const gain = ctx.createGain();
   osc.type = 'triangle';
   osc.frequency.setValueAtTime(160, ctx.currentTime);
   osc.frequency.exponentialRampToValueAtTime(52, ctx.currentTime + 0.11);
   gain.gain.setValueAtTime(0.18, ctx.currentTime);
   gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.13);
   osc.connect(gain); gain.connect(ctx.destination);
   osc.start(); osc.stop(ctx.currentTime + 0.14);
  } catch (_) {}
 };
 document.addEventListener('click', e => {
  if (e.target.closest('#btn-complete-next-now')) { haptic([15, 30, 15]); playStampSound(); }
  else if (e.target.closest('.ck-item, .nb, #btn-add-gasto, .sm-pick-btn')) { haptic(10); }
 });

 const micBtn = document.getElementById('btn-gs-voice');
 const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
 if (micBtn) {
  if (!SR) { micBtn.style.display = 'none'; }
  else {
   let rec = null;
   micBtn.onclick = () => {
    if (rec) { try { rec.stop(); } catch (_) {} rec = null; micBtn.classList.remove('listening'); return; }
    rec = new SR();
    rec.lang = 'pt-BR';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    micBtn.classList.add('listening');
    haptic(15);
    rec.onresult = ev => {
     const txt = ev.results?.[0]?.[0]?.transcript || '';
     const inp = document.getElementById('gs-input');
     if (inp && txt) {
      inp.value = txt;
      inp.dispatchEvent(new Event('input', {bubbles: true}));
     }
    };
    rec.onerror = () => { micBtn.classList.remove('listening'); rec = null; };
    rec.onend = () => { micBtn.classList.remove('listening'); rec = null; };
    try { rec.start(); } catch (_) { micBtn.classList.remove('listening'); rec = null; }
   };
  }
 }

 let wakeLock = null;
 const needsWakeLock = () => ['phrase-modal', 'photo-viewer-modal'].some(id => {
  const el = document.getElementById(id);
  return Boolean(el && el.classList.contains('open'));
 });
 const setWakeLock = async on => {
  try {
   if (on && 'wakeLock' in navigator && !wakeLock && document.visibilityState === 'visible') {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
   } else if (!on && wakeLock) {
    await wakeLock.release(); wakeLock = null;
   }
  } catch (_) {}
 };
 const watchModal = id => {
  const el = document.getElementById(id);
  if (!el || !('MutationObserver' in window)) return;
  new MutationObserver(() => setWakeLock(needsWakeLock())).observe(el, {attributes: true, attributeFilter: ['class']});
 };
 watchModal('phrase-modal');
 watchModal('photo-viewer-modal');
 document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && needsWakeLock()) setWakeLock(true);
 });

 if ('getBattery' in navigator) {
  navigator.getBattery().then(bat => {
   const syncBat = () => {
    const low = !bat.charging && bat.level <= 0.20;
    document.documentElement.classList.toggle('low-power-mode', low);
   };
   syncBat();
   bat.addEventListener('levelchange', syncBat);
   bat.addEventListener('chargingchange', syncBat);
  }).catch(() => {});
 }

 const shareBtn = document.getElementById('btn-share-trip');
 if (shareBtn) {
  shareBtn.onclick = async () => {
   const doneCk = Object.values(E.ck || {}).filter(Boolean).length;
   const totalSpent = sumGastos(E.gastos || []);
   const dCur = DIAS[(E.diaV || 1) - 1] || DIAS[0];
   const text = [
    'Japão 2027 · Dia ' + dCur.dia + ' (' + dCur.base + ')',
    '• Gastos registrados: ' + yenOnly(totalSpent) + ' (' + brl(totalSpent) + ')',
    '• Checklist: ' + doneCk + ' itens prontos',
    '• Roteiro: ' + window.location.href
   ].join('\n');
   if (navigator.share) {
    try { await navigator.share({title: 'Japão 2027 · Progresso', text}); return; } catch (_) {}
   }
   copyTextOffline(text, 'Resumo copiado para colar no WhatsApp!');
  };
 }

 const qgVal = document.getElementById('qg-val');
 const qgTf = document.getElementById('qg-taxfree');
 const syncQgTaxFree = () => {
  const pv = document.getElementById('qg-brl-preview');
  const val = Number(qgVal?.value || 0);
  if (!pv) return;
  const base = pv.textContent.split(' · Tax-Free')[0];
  if (qgTf?.checked && val > 0) {
   const tf = Math.round(val / 1.1);
   pv.textContent = base + ' · Tax-Free ≈ ' + brl(tf);
  } else {
   pv.textContent = base;
  }
 };
 if (qgVal) qgVal.addEventListener('input', () => setTimeout(syncQgTaxFree, 0));
 if (qgTf) qgTf.addEventListener('change', syncQgTaxFree);

 if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
  let _swUserTriggeredReload = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
   if (_swUserTriggeredReload) window.location.reload();
  });
  const showSwWaitingToast = worker => {
   const t = document.getElementById('toast');
   if (!t || !worker) return;
   t.innerHTML = '<span>Nova versão offline pronta</span> <button type="button" class="toast-undo-btn" id="btn-sw-apply-update">Atualizar</button>';
   t.classList.add('show');
   const btn = document.getElementById('btn-sw-apply-update');
   if (btn) btn.onclick = () => {
    _swUserTriggeredReload = true;
    btn.disabled = true;
    btn.textContent = 'Aplicando…';
    worker.postMessage({type: 'SKIP_WAITING'});
   };
  };
  navigator.serviceWorker.getRegistration().then(reg => {
   if (!reg) return;
   if (reg.waiting && navigator.serviceWorker.controller) showSwWaitingToast(reg.waiting);
   reg.addEventListener('updatefound', () => {
    const nw = reg.installing;
    if (!nw) return;
    nw.addEventListener('statechange', () => {
     if (nw.state === 'installed' && navigator.serviceWorker.controller) showSwWaitingToast(nw);
    });
   });
  }).catch(() => {});
 }

 // 8. Camera Receipt Capture (saves compressed photo to IndexedDB 'vouchers' offline)
 const recBtn = document.getElementById('btn-gasto-recibo');
 const recInp = document.getElementById('inp-gasto-recibo');
 if (recBtn && recInp) {
  recBtn.onclick = () => recInp.click();
  const loadTesseract = () => {
   if (window.Tesseract) return Promise.resolve(window.Tesseract);
   return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    s.onload = () => res(window.Tesseract);
    s.onerror = rej;
    document.head.appendChild(s);
   });
  };
  const extractYenFromText = txt => {
   const clean = String(txt || '').replace(/[Oo]/g, '0');
   const hits = [];
   for (const m of clean.matchAll(/(?:¥|￥|JPY|total|合計)?\s*(\d{1,3}(?:[,\.]\d{3})+|\d{2,6})/gi)) {
    const n = Number(m[1].replace(/[,\.]/g, ''));
    if (n >= 50 && n <= 500000) hits.push({n, boost: /¥|￥|jpy|total|合計/i.test(m[0]) ? 1 : 0});
   }
   if (!hits.length) return 0;
   hits.sort((a, b) => (b.boost - a.boost) || (b.n - a.n));
   return hits[0].n;
  };
  recInp.onchange = async () => {
   const f = recInp.files?.[0];
   if (!f) return;
   recBtn.textContent = window.Tesseract ? 'Lendo valor do recibo (OCR)…' : 'Baixando motor OCR offline (1ª vez)…';
   try {
    const dataUrl = await compressImageFile(f, 1200, 0.82);
    await idbPutPhoto({id: 'rec-' + Date.now(), scope: 'vouchers', name: 'Recibo D' + (E.diaV || 1), dataUrl, ts: Date.now()});
    try {
     const T = await loadTesseract();
     const res = await T.recognize(dataUrl, 'eng');
     const val = extractYenFromText(res?.data?.text || '');
     if (val > 0) {
      const qv = document.getElementById('qg-val');
      if (qv) { qv.value = String(val); qv.dispatchEvent(new Event('input', {bubbles: true})); }
      showToast('Recibo salvo + valor lido: ' + yenOnly(val));
     } else {
      showToast('Recibo salvo offline! Digite o valor manualmente.');
     }
    } catch (_) {
     showToast('Recibo salvo offline! (OCR precisa de 1º uso online)');
    }
   } catch (_) { showToast('Não foi possível salvar a foto'); }
   recBtn.innerHTML = svgIcon('camera', 'ui-ico-sm') + '<span>Foto rápida de recibo / etiqueta (offline)</span>';
   recInp.value = '';
  };
 }

 // 9. Live Compass (DeviceOrientation) + Bearing helper for GPS mode
 window.__compassHeading = null;
 if ('DeviceOrientationEvent' in window) {
  window.addEventListener('deviceorientation', ev => {
   const h = typeof ev.webkitCompassHeading === 'number' ? ev.webkitCompassHeading : (typeof ev.alpha === 'number' ? (360 - ev.alpha) : null);
   if (h !== null && !Number.isNaN(h)) {
    window.__compassHeading = h;
    document.querySelectorAll('[data-bearing]').forEach(el => {
     const b = Number(el.dataset.bearing || 0);
     el.style.transform = 'rotate(' + Math.round(b - h) + 'deg)';
    });
   }
  }, {passive: true});
 }

 // 10. Live Shuden (Last Train ~00:15 JST) Alert
 const updateShudenAndCountdown = () => {
  const tk = getTokyoNow();
  const minNow = tk.hour * 60 + tk.minute;
  if (minNow >= 23 * 60 + 15 || minNow <= 15) {
   const rem = minNow <= 15 ? (15 - minNow) : (24 * 60 + 15 - minNow);
   const pbSpan = document.querySelector('#hoje-planb-acc > summary .hoje-sum-ico > span');
   if (pbSpan) pbSpan.textContent = 'Último trem (Shuden) em ~' + rem + ' min!';
  }
 };
 updateShudenAndCountdown();
 setInterval(updateShudenAndCountdown, 30000);


 // ===== VISUAL CRAFT ENGINE (1-10) =====
 const isLowPower = () => document.documentElement.classList.contains('low-power-mode') || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

 // 1. View Transitions API on tab switches
 if (typeof document.startViewTransition === 'function' && typeof goTo === 'function') {
  const _origGoTo = goTo;
  window.goTo = function(id, pushHash = true) {
   if (isLowPower() || id === activeScreen) return _origGoTo(id, pushHash);
   try { document.startViewTransition(() => _origGoTo(id, pushHash)); }
   catch (_) { _origGoTo(id, pushHash); }
  };
 }

 // 2. Subtle Parallax on Roteiro Hero Photo
 let pxTick = false;
 window.addEventListener('scroll', () => {
  if (pxTick || isLowPower() || activeScreen !== 'roteiro') return;
  pxTick = true;
  requestAnimationFrame(() => {
   const img = document.querySelector('#s-roteiro .rt-photo-card img');
   if (img) {
    const shift = Math.min(28, Math.max(0, (window.scrollY || 0) * 0.14));
    img.style.transform = 'translateY(' + shift.toFixed(1) + 'px) scale(1.06)';
   }
   pxTick = false;
  });
 }, {passive: true});

 // 3. Metallic Specular Shine on Gastos Card (pointer + tilt)
 document.addEventListener('pointermove', e => {
  if (isLowPower() || activeScreen !== 'gastos') return;
  const card = e.target.closest?.('#s-gastos .gx-u-card');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
  card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
 }, {passive: true});

 // 4. Momiji Autumn Leaves Celebration Canvas when a day reaches 100%
 window.launchMomijiCelebration = () => {
  if (isLowPower()) return;
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2000';
  cv.width = window.innerWidth; cv.height = window.innerHeight;
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const cols = ['#C44941', '#E55A51', '#D4873B', '#E8A849'];
  const leaves = Array.from({length: 22}, () => ({
   x: Math.random() * cv.width, y: -20 - Math.random() * 120,
   vx: (Math.random() - 0.5) * 1.8, vy: 2.2 + Math.random() * 2.4,
   rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.12,
   sz: 7 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)]
  }));
  const t0 = performance.now();
  const step = now => {
   const elapsed = now - t0;
   ctx.clearRect(0, 0, cv.width, cv.height);
   const alpha = elapsed > 1600 ? Math.max(0, 1 - (elapsed - 1600) / 600) : 1;
   ctx.globalAlpha = alpha;
   for (const l of leaves) {
    l.x += l.vx + Math.sin(elapsed / 320 + l.rot) * 0.6;
    l.y += l.vy; l.rot += l.vr;
    ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot);
    ctx.fillStyle = l.c;
    ctx.beginPath(); ctx.ellipse(0, 0, l.sz, l.sz * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
   }
   if (elapsed < 2200) requestAnimationFrame(step);
   else cv.remove();
  };
  requestAnimationFrame(step);
 };
 document.addEventListener('click', e => {
  if (e.target.closest('#btn-complete-next-now')) {
   setTimeout(() => {
    const d = DIAS[(E.diaV || 1) - 1];
    if (d && d.cron.length > 0 && d.cron.every((_, i) => E.cronCheck[d.dia + '-' + i])) {
     window.launchMomijiCelebration();
    }
   }, 80);
  }
 });

 // 5. Elastic Spring Pill Indicator in Floating Navbar
 const navEl = document.getElementById('nav');
 if (navEl && !document.getElementById('nav-spring-pill')) {
  const pill = document.createElement('div');
  pill.id = 'nav-spring-pill';
  navEl.insertBefore(pill, navEl.firstChild);
  const syncNavPill = () => {
   const act = navEl.querySelector('.nb.active');
   if (!act) return;
   pill.style.width = act.offsetWidth + 'px';
   pill.style.transform = 'translateX(' + act.offsetLeft + 'px)';
  };
  setTimeout(syncNavPill, 50);
  if (document.fonts && document.fonts.ready) {
   document.fonts.ready.then(syncNavPill).catch(() => {});
  }
  window.addEventListener('resize', syncNavPill, {passive: true});
  if ('ResizeObserver' in window) new ResizeObserver(syncNavPill).observe(navEl);
  new MutationObserver(syncNavPill).observe(navEl, {subtree: true, attributes: true, attributeFilter: ['class']});
 }

 // 7. Subtle Touch Ripple on primary buttons & Úteis app icons
 document.addEventListener('pointerdown', e => {
  if (isLowPower()) return;
  const target = e.target.closest?.('.btn-board, .add-btn, #info-guias details:not([open]) > summary');
  if (!target) return;
  const r = target.getBoundingClientRect();
  if (getComputedStyle(target).position === 'static') target.style.position = 'relative';
  target.style.overflow = 'hidden';
  const dot = document.createElement('span');
  dot.className = 'touch-ripple-dot';
  dot.style.left = (e.clientX - r.left) + 'px';
  dot.style.top = (e.clientY - r.top) + 'px';
  target.appendChild(dot);
  setTimeout(() => dot.remove(), 500);
 }, {passive: true});

 // 8. Smooth Number Roll-Up on #ck-pct
 let lastCkPct = -1;
 const ckPctEl = document.getElementById('ck-pct');
 if (ckPctEl && 'MutationObserver' in window) {
  new MutationObserver(() => {
   if (isLowPower()) return;
   const target = parseInt(ckPctEl.textContent, 10);
   if (Number.isNaN(target) || target === lastCkPct || ckPctEl.dataset.animating) return;
   const from = lastCkPct < 0 ? target : lastCkPct;
   lastCkPct = target;
   if (from === target) return;
   ckPctEl.dataset.animating = '1';
   const t0 = performance.now();
   const tick = now => {
    const p = Math.min(1, (now - t0) / 260);
    ckPctEl.textContent = Math.round(from + (target - from) * p) + '%';
    if (p < 1) requestAnimationFrame(tick);
    else { ckPctEl.textContent = target + '%'; delete ckPctEl.dataset.animating; }
   };
   requestAnimationFrame(tick);
  }).observe(ckPctEl, {childList: true, characterData: true, subtree: true});
 }

 // 9. JST Ambient Sky Mood
 const syncJstSky = () => {
  const h = getTokyoNow().hour;
  document.documentElement.dataset.jstSky = (h >= 5 && h < 9) ? 'dawn' : (h >= 9 && h < 17) ? 'day' : (h >= 17 && h < 20) ? 'sunset' : 'night';
 };
 syncJstSky();
 setInterval(syncJstSky, 300000);

 // 10. Swipe-Down to Dismiss on Full-Screen Panels when at scrollTop === 0
 let sdStartY = 0, sdDet = null, sdDy = 0;
 document.addEventListener('touchstart', e => {
  if (e.touches.length !== 1) return;
  const det = e.target.closest?.('details.hoje-extras-acc[open], details.ck-bag-group[open]');
  if (!det || det.scrollTop > 2) { sdDet = null; return; }
  sdDet = det; sdStartY = e.touches[0].clientY; sdDy = 0;
 }, {passive: true});
 document.addEventListener('touchmove', e => {
  if (!sdDet || !e.touches.length) return;
  const dy = e.touches[0].clientY - sdStartY;
  if (dy > 12 && sdDet.scrollTop <= 0) {
   sdDy = dy;
   sdDet.style.transform = 'translateY(' + Math.min(dy * 0.65, 180) + 'px) scale(' + (1 - Math.min(dy / 1600, 0.06)).toFixed(3) + ')';
   sdDet.style.borderRadius = '24px';
  }
 }, {passive: true});
 document.addEventListener('touchend', () => {
  if (!sdDet) return;
  const d = sdDet; sdDet = null;
  if (sdDy > 95) {
   d.style.transform = ''; d.style.borderRadius = '';
   closeOpenInfoApp(d);
  } else {
   d.style.transition = 'transform 0.2s ease';
   d.style.transform = ''; d.style.borderRadius = '';
   setTimeout(() => { d.style.transition = ''; }, 210);
  }
 }, {passive: true});

})();



/* === EDITORIAL PROGRESSIVE DISCLOSURE === */
(function initEditorialDisclosure() {
  function tagLongSteps() {
    const els = document.querySelectorAll('#s-hoje .hoje-step-desc, #s-hoje .step-como, #s-roteiro .rt-step-desc, #s-roteiro .cron-como');
    els.forEach(el => {
      if (el.dataset.pdInit) return;
      if ((el.textContent || '').trim().length > 110) {
        el.dataset.pdInit = '1';
        el.classList.add('step-como-collapsible');
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          el.classList.toggle('expanded');
        });
      }
    });
  }
  const mo = new MutationObserver(() => tagLongSteps());
  if (document.body) mo.observe(document.body, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', tagLongSteps);
  setTimeout(tagLongSteps, 400);
})();



// ===== FASE 1 ENGINE (Storage Persist/Estimate, Sun Contrast, Split ÷2 Integer, Pinch-to-Zoom, Share Target, Polyline Decoder) =====
(function initFase1Engine() {
 /** @param {string} str @param {number} [precision=5] @returns {Array<[number, number]>} */
 window.decodeEncodedPolyline = function decodeEncodedPolyline(str, precision = 5) {
  let index = 0, lat = 0, lng = 0;
  /** @type {Array<[number, number]>} */
  const coords = [];
  const factor = Math.pow(10, precision);
  while (index < str.length) {
   let b, shift = 0, result = 0;
   do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
   lat += (result & 1) ? ~(result >> 1) : (result >> 1);
   shift = 0; result = 0;
   do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
   lng += (result & 1) ? ~(result >> 1) : (result >> 1);
   coords.push([lat / factor, lng / factor]);
  }
  return coords;
 };

 const requestPersist = async () => {
  try {
   if (navigator.storage && navigator.storage.persist) {
    const already = navigator.storage.persisted ? await navigator.storage.persisted() : false;
    return already || await navigator.storage.persist();
   }
  } catch (_) {}
  return false;
 };
 requestPersist();

 const refreshOfflineStorageUI = async () => {
  const el = document.getElementById('offline-storage-meta');
  if (!el) return;
  try {
   const persisted = (navigator.storage && navigator.storage.persisted) ? await navigator.storage.persisted() : false;
   let usageTxt = 'não informado';
   if (navigator.storage && navigator.storage.estimate) {
    const est = await navigator.storage.estimate();
    const uMB = ((est.usage || 0) / (1024 * 1024)).toFixed(1).replace('.', ',');
    const qMB = est.quota ? Math.round(est.quota / (1024 * 1024)) : 0;
    usageTxt = qMB ? `${uMB} MB usados de ${qMB} MB` : `${uMB} MB usados`;
   }
   let mediaCount = 0;
   if ('caches' in window) {
    try {
     const c = await caches.open('japao2027-media-v2');
     mediaCount = (await c.keys()).length;
    } catch (_) {}
   }
   const nextHtml = `Status: <b>${persisted ? 'Protegido (persistente)' : 'Padrão'}</b> · Uso: <b>${usageTxt}</b> · Fotos em cache: <b>${mediaCount}</b>`;
   if (el.isConnected && el.innerHTML !== nextHtml) el.innerHTML = nextHtml;
  } catch (_) {
   const fallbackTxt = 'Armazenamento offline ativo neste dispositivo.';
   if (el.isConnected && el.textContent !== fallbackTxt) el.textContent = fallbackTxt;
  }
 };

 const applySunContrast = on => {
  if (on) document.documentElement.setAttribute('data-contrast', 'high');
  else document.documentElement.removeAttribute('data-contrast');
  try { localStorage.setItem('j27_sun_contrast', on ? '1' : '0'); } catch (_) {}
  const b = document.getElementById('btn-toggle-sun-contrast');
  const want = on ? 'Sol Forte: ATIVO' : 'Modo Sol Forte';
  if (b && b.textContent !== want) b.textContent = want;
 };
 try { if (localStorage.getItem('j27_sun_contrast') === '1') applySunContrast(true); } catch (_) {}

 document.addEventListener('click', async e => {
  const t = e.target;
  if (!(t instanceof Element)) return;

  const dlBtn = t.closest('#btn-download-all-media');
  if (dlBtn) {
   dlBtn.setAttribute('disabled', 'true');
   dlBtn.textContent = 'Baixando mídia…';
   await requestPersist();
   try {
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (sw) sw.postMessage({type: 'PRECACHE_MEDIA'});
    await Promise.allSettled([fetch('./data/guias.json'), fetch('./routes.json')]);
    setTimeout(async () => {
     await refreshOfflineStorageUI();
     dlBtn.removeAttribute('disabled');
     dlBtn.textContent = 'Mídia offline atualizada';
     if (typeof showToast === 'function') showToast('Mídia e dados salvos para uso offline');
    }, 1400);
   } catch (_) {
    dlBtn.removeAttribute('disabled');
    dlBtn.textContent = 'Tentar novamente';
   }
   return;
  }

  if (t.closest('#btn-toggle-sun-contrast')) {
   const isOn = document.documentElement.getAttribute('data-contrast') === 'high';
   applySunContrast(!isOn);
   if (typeof showToast === 'function') showToast(!isOn ? 'Modo Sol Forte ativado (alto contraste)' : 'Contraste padrão restaurado');
   return;
  }

  if (t.closest('#btn-share-json')) {
   if (typeof exportTripPackageJSON === 'function') {
    await exportTripPackageJSON({ modules: [...TRIP_MODULE_KEYS], share: true });
   }
   return;
  }

  const splitBtn = t.closest('#btn-mg-split2');
  if (splitBtn) {
   const inp = /** @type {HTMLInputElement|null} */ (document.getElementById('mgv'));
   const desc = /** @type {HTMLInputElement|null} */ (document.getElementById('mgdesc'));
   if (inp) {
    const rawInt = parseInt(inp.value, 10);
    if (Number.isFinite(rawInt) && rawInt >= 2) {
     const half = Math.round(rawInt / 2);
     inp.value = String(half);
     inp.dispatchEvent(new Event('input', {bubbles: true}));
     if (desc && !desc.value.includes('(÷2)')) desc.value = (desc.value.trim() ? desc.value.trim() + ' (÷2)' : 'Conta dividida (÷2)');
     if (typeof showToast === 'function') showToast(`Dividido em inteiros: ¥ ${half.toLocaleString('pt-BR')} por pessoa`);
    } else if (typeof showToast === 'function') {
     showToast('Digite o total da conta antes de dividir por 2');
    }
   }
   return;
  }
 });

 const dmBody = document.getElementById('dm-body');
 if (dmBody && 'MutationObserver' in window) {
  let _lastMetaNode = null;
  new MutationObserver(() => {
   const metaEl = document.getElementById('offline-storage-meta');
   if (!metaEl) { _lastMetaNode = null; return; }
   if (metaEl === _lastMetaNode) return;
   _lastMetaNode = metaEl;
   refreshOfflineStorageUI();
   const b = document.getElementById('btn-toggle-sun-contrast');
   const want = document.documentElement.getAttribute('data-contrast') === 'high' ? 'Sol Forte: ATIVO' : 'Modo Sol Forte';
   if (b && b.textContent !== want) b.textContent = want;
  }).observe(dmBody, {childList: true});
 }

 const pvImg = document.getElementById('photo-viewer-img');
 if (pvImg) {
  const ptrs = new Map();
  let scale = 1, tx = 0, ty = 0, lastDist = 0, lastTap = 0, panStart = null, swipeStartX = null;
  const applyTransform = () => {
   pvImg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
   pvImg.style.touchAction = scale > 1 ? 'none' : 'pan-y';
  };
  const resetZoom = () => { scale = 1; tx = 0; ty = 0; lastDist = 0; panStart = null; swipeStartX = null; applyTransform(); };
  const stepScopePhoto = dir => {
   if (!photoViewerCurrentId || !Array.isArray(_photoViewerScopeList) || _photoViewerScopeList.length < 2) return;
   const idx = _photoViewerScopeList.findIndex(x => x.id === photoViewerCurrentId.id);
   if (idx < 0) return;
   const nextIdx = (idx + dir + _photoViewerScopeList.length) % _photoViewerScopeList.length;
   const found = _photoViewerScopeList[nextIdx];
   if (!found) return;
   photoViewerCurrentId = Object.assign({}, photoViewerCurrentId, { id: found.id });
   const titleEl = document.getElementById('pv-title');
   if (titleEl) titleEl.textContent = found.label;
   pvImg.src = found.dataUrl;
   const isDayScope = /^dia-(\d+)$/.test(photoViewerCurrentId.scope || '');
   const setBtn = document.getElementById('btn-pv-set-cover');
   if (setBtn && isDayScope) {
    const dn = Number(photoViewerCurrentId.scope.slice(4));
    const isCur = E.dayCovers && E.dayCovers[String(dn)] === found.id;
    setBtn.textContent = isCur ? `Capa ativa do D${dn} (remover)` : `Usar como capa do D${dn}`;
   }
  };
  pvImg.addEventListener('pointerdown', e => {
   ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
   try { pvImg.setPointerCapture(e.pointerId); } catch (_) {}
   if (ptrs.size === 1) {
    const now = Date.now();
    if (now - lastTap < 280) {
     scale = scale > 1.2 ? 1 : 2.2;
     if (scale === 1) { tx = 0; ty = 0; }
     applyTransform();
     lastTap = 0;
     return;
    }
    lastTap = now;
    if (scale > 1) { panStart = {x: e.clientX - tx, y: e.clientY - ty}; swipeStartX = null; }
    else { swipeStartX = e.clientX; }
   } else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    lastDist = Math.hypot(a.x - b.x, a.y - b.y);
    panStart = null;
    swipeStartX = null;
   }
  });
  pvImg.addEventListener('pointermove', e => {
   if (!ptrs.has(e.pointerId)) return;
   ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
   if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (lastDist > 0) {
     scale = Math.min(4, Math.max(1, scale * (dist / lastDist)));
     if (scale === 1) { tx = 0; ty = 0; }
     applyTransform();
    }
    lastDist = dist;
   } else if (ptrs.size === 1 && panStart && scale > 1) {
    tx = e.clientX - panStart.x;
    ty = e.clientY - panStart.y;
    applyTransform();
   }
  });
  const endPtr = e => {
   if (ptrs.size === 1 && scale === 1 && swipeStartX !== null) {
    const dx = e.clientX - swipeStartX;
    if (Math.abs(dx) > 64) stepScopePhoto(dx < 0 ? 1 : -1);
   }
   ptrs.delete(e.pointerId);
   if (ptrs.size < 2) lastDist = 0;
   if (ptrs.size === 0) { panStart = null; swipeStartX = null; }
  };
  pvImg.addEventListener('pointerup', endPtr);
  pvImg.addEventListener('pointercancel', endPtr);
  const pvModal = document.getElementById('photo-viewer-modal');
  if (pvModal && 'MutationObserver' in window) {
   new MutationObserver(() => { if (!pvModal.classList.contains('open')) resetZoom(); }).observe(pvModal, {attributes: true, attributeFilter: ['class']});
  }
 }

 try {
  const sp = new URLSearchParams(window.location.search);
  const shared = (sp.get('shared_text') || sp.get('shared_url') || sp.get('shared_title') || '').trim();
  if (shared) {
   setTimeout(() => {
    const gsBtn = document.getElementById('btn-global-search');
    const gsInp = /** @type {HTMLInputElement|null} */ (document.getElementById('gs-input'));
    if (gsBtn) gsBtn.click();
    if (gsInp) { gsInp.value = shared; gsInp.dispatchEvent(new Event('input', {bubbles: true})); }
    history.replaceState(null, '', window.location.pathname + window.location.hash);
   }, 350);
  }
 } catch (_) {}
})();
