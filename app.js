// @ts-check
window['__APP_VERSION'] = 'v66';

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
    ? `Mapa · ${getFilteredMapDias().length} dias`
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

function renderGruQuotaBox() {
 const box = $('gru-quota-box');
 if (!box) return;
 const compYen = sumGastos(E.gastos.filter(g => g.cat === 'compras'));
 const usdRate = Number(E.fxUsdRate) > 0 ? Number(E.fxUsdRate) : (1 / 150);
 const estUsd = Math.round(compYen * usdRate);
 const pct = Math.min(100, Math.round((estUsd / 1000) * 100));
 const over = estUsd > 1000;
 const refLbl = Number(E.fxUsdRate) > 0 ? `USD ao vivo · ¥ ${Math.round(1 / usdRate)}/USD` : 'ref. offline ¥ 150/USD';
 box.innerHTML = `<div class="gru-quota-top"><span>Cota Alfândega Brasil (GRU · US$ 1.000)</span><b class="mono" style="color:${over ? 'var(--bad)' : 'var(--ok)'}">~US$ ${estUsd.toLocaleString('pt-BR')} (${pct}%)</b></div>
  <div class="gx-bud-bar"><i class="${over ? 'over' : (pct >= 80 ? 'warn' : '')}" style="width:${pct}%"></i></div>
  <div style="font-size:0.74rem;color:var(--text3);margin-top:4px">Compras registradas: ${yenOnly(compYen)} (${refLbl}).</div>`;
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
 if (isMap) syncMapViewportMetrics();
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

function setRoteiroMode(mode) {
 routeViewMode = mode === 'map' ? 'map' : (mode === 'list' ? 'list' : 'day');
 if (routeViewMode === 'map') {
  if (!mapBaseUserPicked) {
   const dCur = DIAS[(E.rotDia || E.diaV || 1) - 1] || DIAS[0];
   mapBaseFilter = dCur.base === 'Voo' ? 'Osaka' : (dCur.base || 'Tóquio');
   mapHighlightDia = dCur.dia;
  }
  mapFilterDia = mapFilterDia || 'all';
  renderRoteiro();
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

const TABI_QA_INDEX = [
 {q: 'Quanto posso gastar hoje?', keys: 'gastar orcamento saldo dinheiro quanto verba ritmo dia', cat: 'Finanças'},
 {q: 'Qual a saída do hotel e cartão Táxi JP?', keys: 'saida hotel taxi endereco estacao ginza sanchome sotetsu fresa namba shijo', cat: 'Hotel'},
 {q: 'O que cortar se apertar e qual o Plano B?', keys: 'cortar plano b chuva atrasar apertar manter', cat: 'Roteiro'},
 {q: 'Estratégia de saque ATM e zeragem do Suica', keys: 'saque atm 7-bank 7-eleven suica taxa sobrar zerar dinheiro fisico', cat: 'Finanças'},
 {q: 'Onde comprar mala nova, Takkyubin e regra Shinkansen', keys: 'mala malas takkyubin bagagem ginza karen don quijote biccamera 160cm mochila', cat: 'Bagagem'},
 {q: 'Onde achar roupas 3L–5L e tênis 29–30 cm no Japão', keys: 'roupa roupas 3l 4l 5l grande big tall sakazen uniqlo grand-back tenis 29 30 abc-mart', cat: 'Compras'},
 {q: 'Regras de Tax-Free (¥ 5.000+ sem imposto · Recibo Único) e Alfândega (US$ 1.000)', keys: 'tax-free taxfree imposto reembolso alfandega gru cota brasil 1000 passaporte kix recibo unico', cat: 'Compras'},
 {q: 'Shinkansen (SmartEX) e Kansai-Hiroshima Area Pass', keys: 'shinkansen trem passes smartex hayatoku kansai hiroshima hakone freepass fuji assento', cat: 'Transporte'},
 {q: 'Datas e horários para comprar Disney (D3/D5) e USJ (D17)', keys: 'disney disneyland disneysea usj universal parque ingresso reserva prazo data comprar', cat: 'Reservas'},
 {q: 'Emergência (110/119), Consulado e Hospital 24h', keys: 'emergencia policia ambulancia 110 119 consulado hospital seguro medico sos', cat: 'SOS'},
 {q: 'Alternativas de hotéis baratos (Akasaka, Ginza, Quioto, Osaka)', keys: 'hoteis barato economico akasaka ginza quioto osaka alternativa preco', cat: 'Hotéis'},
 {q: 'Bloco flutuante por clima (D6–D9: Fuji, Hakone, Kamakura, Respiro)', keys: 'bloco flutuante clima d6 d7 d8 d9 kawaguchiko monte fuji hakone kamakura chuva previsao', cat: 'Clima'},
 {q: 'Iluminações noturnas em Quioto (Kodai-ji e To-ji) e Himeji vs. Osaka', keys: 'iluminacao noturna koyo kodai-ji kodaiji to-ji toji quioto himeji castelo osaka momijidani mare', cat: 'Roteiro'},
 {q: 'Dias de lavanderia (D8, D15, D18) e roupas de outono', keys: 'lavanderia lavar roupa coin laundry clima frio outono camadas', cat: 'Logística'},
 {q: 'Último trem (Shuden) e volta para o hotel à noite', keys: 'ultimo trem shuden meia noite tarde metro fechou voltar hotel', cat: 'Transporte'},
 {q: 'Visit Japan Web, visto brasileiro e eSIM', keys: 'visto visit japan web vjw qr imigracao esim internet chip offline', cat: 'Entrada'},
 {q: 'Etiqueta no Japão (gorjeta, escada rolante, lixo, onsen)', keys: 'etiqueta cultura gorjeta escada rolante lixo onsen tatuagem maneira modo trem', cat: 'Cultura'},
 {q: 'Refeições sugeridas do dia ativo', keys: 'refeicao refeicoes comer almoco jantar cafe restaurante ramen sushiro', cat: 'Gastronomia'},
 {q: 'Como pedir a conta em japonês?', keys: 'pedir conta japones frase falar dizer okaikei', cat: 'Frase JP'}
];

function getTabiSuggestions(raw) {
 const q = norm(raw || '').trim();
 if (!q) return [];
 const out = [];
 for (const it of TABI_QA_INDEX) {
  if (norm(it.q + ' ' + it.keys).includes(q)) out.push({label: it.q, ask: it.q, cat: it.cat});
 }
 for (const fr of (GUIAS.frases_jp || [])) {
  if (norm(fr.pt + ' ' + fr.romaji + ' ' + fr.jp).includes(q)) {
   out.push({label: `Frase JP: ${fr.pt}`, ask: `frase:${fr.pt}`, cat: 'Japonês'});
  }
 }
 for (const day of DIAS) {
  if (norm(`dia ${day.dia} d${day.dia} ${day.base} ${day.foco} ${day.koyo || ''}`).includes(q)) {
   out.push({label: `D${day.dia} (${day.base}) · ${day.foco}`, ask: `dia:${day.dia}`, cat: 'Roteiro'});
  }
 }
 return out.slice(0, 6);
}

function answerTabiQuestion(rawQ) {
 const rawStr = String(rawQ || '').trim();
 const d = DIAS[E.diaV - 1] || DIAS[0];
 const hObj = HOTEIS.find(h => h.cidade === d.base);
 const m = computeSmartMetrics();
 const daySpent = sumGastos(E.gastos.filter(g => Number(g.dia) === d.dia));
 const dayRem = sumDiaVar(d) - daySpent;
 const remDays = Math.max(1, 22 - d.dia);
 const varSpentNoComp = sumGastos(E.gastos.filter(g => g.cat !== 'hospedagem' && g.cat !== 'compras'));
 const varPlanNoComp = DIAS.reduce((s, x) => s + x.food + x.transp + x.ingressos, 0);
 const pace = Math.max(0, Math.round((varPlanNoComp - varSpentNoComp) / remDays));

 const bindActions = rootEl => {
  if (!rootEl) return;
  const closeGS = () => { try { setModalOpen('global-search-modal', false); } catch (_) {} };
  if (hObj) rootEl.querySelector('#btn-ask-open-taxi')?.addEventListener('click', () => { closeGS(); openPhraseModal(`Táxi · ${hObj.nome}`, `${hObj.jpName}\n${hObj.jpAddr}`, hObj.end); });
  rootEl.querySelector('#btn-ask-open-hoteis')?.addEventListener('click', () => { closeGS(); openDados('hoteis'); });
  rootEl.querySelector('#btn-ask-open-suica')?.addEventListener('click', () => { closeGS(); openSuicaModal(); });
  rootEl.querySelector('#btn-ask-open-res')?.addEventListener('click', () => { closeGS(); openDados('reservas'); });
  rootEl.querySelector('#btn-ask-open-sos')?.addEventListener('click', () => { closeGS(); E.infoTab = 'sos'; goTo('info'); });
 };

 if (!rawStr) {
  return {
   isGeneric: true,
   html: `<b>Resumo rápido do Dia ${d.dia} (${esc(d.base)}):</b> ${esc(d.foco)}<br><b>Saldo variável hoje:</b> <span class="mono">${yenOnly(Math.max(0, dayRem))}</span> · <b>Suica:</b> <span class="mono">${yenOnly(E.suicaSaldo || 0)}</span>.`,
   bind: bindActions
  };
 }

 if (rawStr.startsWith('dia:')) {
  const dn = Number(rawStr.slice(4));
  const td = DIAS[dn - 1];
  if (td) {
   return {
    isGeneric: false,
    html: `<b>Dia ${td.dia} (${esc(td.base)} · ${formatDiaDate(td.dia)}):</b> ${esc(td.foco)}<br>${esc(td.dica || td.transporte)}<br><button type="button" class="mini-btn" style="margin-top:8px" id="btn-ask-go-dia">Abrir Dia ${td.dia}</button>`,
    bind: rootEl => rootEl?.querySelector('#btn-ask-go-dia')?.addEventListener('click', () => { try { setModalOpen('global-search-modal', false); } catch (_) {} setSelectedDia(td.dia); })
   };
  }
 }
 if (rawStr.startsWith('frase:')) {
  const fpt = rawStr.slice(6);
  const fr = (GUIAS.frases_jp || []).find(f => f.pt === fpt);
  if (fr) {
   return {
    isGeneric: false,
    html: `<b>${esc(fr.pt)}</b><br><span style="font-family:var(--font-jp);font-size:1.1rem;font-weight:800;color:var(--text)">${esc(fr.jp)}</span><br><em>${esc(fr.romaji)}</em><br><button type="button" class="mini-btn" style="margin-top:8px" id="btn-ask-open-fr">Abrir em Tela Cheia</button>`,
    bind: rootEl => rootEl?.querySelector('#btn-ask-open-fr')?.addEventListener('click', () => { try { setModalOpen('global-search-modal', false); } catch (_) {} openPhraseModal(fr.pt, fr.jp, fr.romaji); })
   };
  }
 }

 const q = norm(rawStr);
 let outHtml = '';
 let isGeneric = false;
 if (/gastar|orcamento|saldo|dinheiro|quanto|verba|ritmo/.test(q) && !/saque|atm|sobrar/.test(q)) {
  outHtml = `<b>Orçamento D${d.dia}:</b> livre <span class="mono">${yenOnly(Math.max(0, dayRem))}</span> (${brl(Math.max(0, dayRem))}) do teto variável de ${yenOnly(sumDiaVar(d))}.<br><b>Ritmo ajustado (${remDays}d):</b> <span class="mono">${yenOnly(pace)}/dia</span> · Saldo compras: <span class="mono">${yenOnly(Math.max(0, m.comprasSaldo))}</span> · Espécie guia hoje: <span class="mono">${yenOnly(d.dinheiro)}</span>.`;
 } else if (/saida|hotel|taxi|endereco/.test(q) && !/barato|economico|akasaka|ginza/.test(q)) {
  outHtml = `<b>Hotel D${d.dia}:</b> ${esc(d.hotel)}<br><b>Saída da estação:</b> ${esc(d.saidaEstacao || d.stationBanner?.saida || d.transporte)}${hObj ? `<br><button type="button" class="mini-btn" style="margin-top:8px" id="btn-ask-open-taxi">Abrir Cartão Táxi JP</button>` : ''}`;
 } else if (/barato|economico|akasaka|ginza|alternativa/.test(q)) {
  outHtml = `<b>Alternativas econômicas (Cenário A · ~¥8.500–10.000/pess):</b><br>• <b>Akasaka:</b> Sotetsu Fresa Inn Akasaka / Henn na Hotel<br>• <b>Ginza:</b> Sotetsu Fresa Inn Ginza-Sanchome (titular) / Nanachome / Sardonyx<br>• <b>Quioto:</b> Sotetsu Fresa Inn Shijo (titular) / Hotel Keihan Kyoto Grande<br>• <b>Osaka:</b> Sotetsu Fresa Inn Osaka-Namba (titular) / Via Inn Shin-Osaka<br><button type="button" class="mini-btn" style="margin-top:8px" id="btn-ask-open-hoteis">Ver todos em Dados da Viagem</button>`;
 } else if (/cortar|plano b|chuva|atras|apertar/.test(q)) {
  outHtml = `<b>Manter no D${d.dia}:</b> ${esc(d.manter)}<br><b>Cortar se apertar:</b> ${esc(d.cortar)}<br><b>Plano B (chuva):</b> ${esc(d.planoB)}`;
 } else if (/saque|atm|7-bank|7-eleven|suica|taxa|sobrar|zerar/.test(q)) {
  outHtml = `<b>Suica atual:</b> <span class="mono">${yenOnly(E.suicaSaldo || 0)}</span> · <b>ATM:</b> saque em <b>7-Bank (7-Eleven)</b> escolhendo sempre <b>JPY</b> (nunca BRL). Guia total: <b>¥ 65.000</b> (D1 ¥25k, D10 ¥25k, D16 opcional ¥10–15k).<br><b>Saída KIX (D18–D21):</b> Suica JR East não reembolsa em Osaka! Zere moedas e Suica em konbinis/Duty Free KIX (aceitam pagamento misto + cartão).<br><button type="button" class="mini-btn" style="margin-top:8px" id="btn-ask-open-suica">+ Recarregar Suica</button>`;
 } else if (/mala|takkyubin|bagagem|160|karen|don quijote|mochila/.test(q)) {
  outHtml = `<b>Setup de malas:</b> Ida = 1 mochila (25–30L) + 1 mala despachada (55–60% cheia).<br><b>Mala extra barata:</b> Ginza Karen (¥5.500–8.500), MEGA Don Quijote Dotonbori (¥6.500–12.000, compre no D18/D20 p/ evitar Takkyubin extra).<br><b>Takkyubin:</b> 2× (D8 c/ entrega 02/11 e D15 · ~¥5.000 total). No D21, leve a mala direto no <b>Nankai Rapi:t</b> até KIX. <b>Shinkansen >160 cm:</b> assento com bagageiro grátis no SmartEX.`;
 } else if (/3l|4l|5l|roupa|tenis|29|30|grande|sakazen|uniqlo|abc-mart|big tall/.test(q)) {
  outHtml = `<b>Roupas 3L–5L:</b> Sakazen Shinjuku/Shibuya (D8), Uniqlo Online JP (até 4XL retirada na loja) e Grand-Back/Foel Osaka (D18).<br><b>Tênis 29–30 cm:</b> ABC-MART Grand Stage (Shibuya D2 / Shinsaibashi D18), Atmos e Nike Harajuku (peça em cm: 29 / 29.5 / 30 cm).`;
 } else if (/tax-free|taxfree|imposto|alfandega|gru|cota|1000/.test(q)) {
  const compYen = sumGastos(E.gastos.filter(g => g.cat === 'compras'));
  const usdRate = Number(E.fxUsdRate) > 0 ? Number(E.fxUsdRate) : (1 / 150);
  outHtml = `<b>Tax-Free (recibo único · 01/11/2026+):</b> mínimo <b>¥ 5.000 (sem imposto)</b> por loja/dia, sem saco lacrado e sem distinção gerais/consumíveis. Cada recibo é bloco único: consumir/perder 1 item invalida a nota inteira. Separe no caixa o que vai consumir no Japão e guarde embalagens originais até KIX (caixa cobra +10% e reembolso cai pós-validação em KIX antes do check-in: verde = liberado, vermelho = inspeção).<br><b>Cota Brasil (GRU):</b> US$ 1.000 (suas compras: ${yenOnly(compYen)} ≈ US$ ${Math.round(compYen * usdRate)}).`;
 } else if (/flutuante|kawaguchiko|fuji|d6-d9|bloco/.test(q)) {
  outHtml = `<b>Bloco Flutuante por Clima (D6–D9 · 29/10–01/11):</b> decida 48h antes pela previsão:<br>• <b>Dia mais limpo:</b> Kawaguchiko + Chureito Pagoda (ônibus c/ remarcação ou 2–3d antes, fora do fim de semana)<br>• <b>Bom/parc. nublado:</b> Hakone (evitar sábado)<br>• <b>Nublado:</b> Kamakura<br>• <b>Chuvoso:</b> Respiro + Lavanderia + Sakazen (3L–5L)<br><b>Regra:</b> despachar Takkyubin → Quioto até a <b>manhã do D9</b> (confirmando entrega 24h).`;
 } else if (/iluminac|kodai|to-ji|toji|himeji|momijidani|mare/.test(q)) {
  outHtml = `<b>Iluminações noturnas em Quioto (confirmar datas 2027):</b><br>• <b>To-ji (D11 noite · ¥1.000):</b> 18:00–21:30 (ref. 2026: 31/10–13/12); encaixa também no D10.<br>• <b>Kodai-ji (D15 noite · ¥800):</b> 17:00–22:00 (ref. 2026: 23/10–13/12), lago Garyo-ike; pode antecipar ao D12.<br><b>Himeji (D20):</b> manhã no último dia do passe (combo Koko-en ¥2.600) após recuperação em Osaka no D18, eliminando redundância do Castelo de Osaka.<br><b>Miyajima (D19):</b> reversível pela maré (Ordem A ou B) + Momijidani Park (30–40 min grátis, koyo 11/11).`;
 } else if (/shinkansen|passes|smartex|hayatoku|kansai|hiroshima|hakone/.test(q)) {
  outHtml = `<b>D6 Hakone:</b> Hakone Freepass (~¥7.100/2d).<br><b>D10 Tóquio→Quioto:</b> SmartEX EX Hayatoku 21 (~¥12.430, testar cartão 3DS 2.0 início out/2027, assentos E/D lado Monte Fuji).<br><b>D16–D20:</b> Kansai-Hiroshima Area Pass (¥17.000; inclui Nozomi/Mizuho p/ Hiroshima D19 e Himeji D20, USJ, balsa JR Miyajima e ônibus Meipuru-pu; compra online exige cartão físico na retirada).`;
 } else if (/disney|usj|universal|parque|ingresso|prazo|reserva/.test(q)) {
  outHtml = `<b>Datas críticas de compra:</b><br>• <b>Disneyland (D3):</b> abre 26/08/2027 às 02:00 BRT<br>• <b>DisneySea (D5):</b> abre 28/08/2027 às 02:00 BRT<br>• <b>USJ (D17):</b> abre ~09/09/2027 (preço dinâmico)<br><button type="button" class="mini-btn" style="margin-top:8px" id="btn-ask-open-res">Ver todas as reservas</button>`;
 } else if (/emergencia|110|119|policia|ambulancia|consulado|hospital|sos/.test(q)) {
  outHtml = `<b>Emergência Japão (grátis):</b> Polícia <b>110</b> · Ambulância/Bombeiros <b>119</b>.<br><b>Consulado Brasil 24h:</b> +81 90-3345-7211 · <b>Hospital Internacional:</b> St. Luke's (Tóquio, +81 3-3541-5151).<br><button type="button" class="mini-btn" style="margin-top:8px" id="btn-ask-open-sos">Abrir aba Emergência</button>`;
 } else if (/lavanderia|lavar|clima|frio|outono/.test(q)) {
  outHtml = `<b>Lavanderias programadas:</b> D8 (Tóquio), D15 (Quioto) e D18 (Osaka): cerca de ¥500 a ¥800 por ciclo.<br><b>Clima Out/Nov:</b> 10–21 °C (use camadas: camiseta + suéter/fleece + corta-vento impermeável).`;
 } else if (/ultimo trem|shuden|meia noite|fechou/.test(q)) {
  outHtml = `<b>Último trem (Shuden):</b> trens e metrôs param entre <b>23:30 e 00:50</b>. Se perder, abra o cartão Washi do hotel em japonês para mostrar ao taxista.`;
 } else if (/visto|vjw|visit japan|esim|imigracao/.test(q)) {
  outHtml = `<b>Visto:</b> isenção para brasileiros até 29/09/2029 (passaporte eletrônico). <b>Visit Japan Web:</b> opcional, gere os QRs offline antes do embarque. <b>eSIM:</b> ative na chegada com Roaming de Dados ligado.`;
 } else if (/etiqueta|cultura|gorjeta|escada|lixo|onsen/.test(q)) {
  outHtml = `<b>Etiqueta rápida:</b> sem gorjeta; celular silencioso no trem; escada rolante à <b>esquerda</b> em Tóquio e à <b>direita</b> em Osaka/Quioto; leve saquinho para lixo; tatuagens em onsen exigem adesivo ou banho privativo.`;
 } else if (/refeic|comer|almoco|jantar|cafe|restaurante|ramen/.test(q)) {
  const mls = (d.mealsRich || []).map(x => `• <b>${esc(x.turno)}:</b> ${esc(x.local)} (${esc(x.horario || '')})`).join('<br>');
  outHtml = `<b>Refeições do Dia ${d.dia}:</b><br>${mls || esc(d.refeicoes)}`;
 } else if (/conta|japones|frase|falar|dizer|obrigado|banheiro|ajuda|okaikei/.test(q)) {
  const frs = GUIAS.frases_jp || [];
  const kw = q.split(/\s+/).find(w => w.length > 3 && !/como|dizer|japones|pedir|falar|frase/.test(w)) || 'conta';
  const hit = frs.find(f => norm(f.pt + ' ' + f.romaji).includes(kw)) || frs[0];
  return {
   isGeneric: !hit,
   html: hit ? `<b>${esc(hit.pt)}</b><br><span style="font-family:var(--font-jp);font-size:1.1rem;font-weight:800;color:var(--text)">${esc(hit.jp)}</span><br><em>${esc(hit.romaji)}</em><br><button type="button" class="mini-btn" style="margin-top:8px" id="btn-ask-open-fr">Abrir em Tela Cheia</button>` : 'Consulte Úteis/Dados → Frases JP.',
   bind: rootEl => { if (hit) rootEl?.querySelector('#btn-ask-open-fr')?.addEventListener('click', () => { try { setModalOpen('global-search-modal', false); } catch (_) {} openPhraseModal(hit.pt, hit.jp, hit.romaji); }); }
  };
 } else {
  const hitDia = DIAS.find(x => norm([x.foco, x.dica, x.transporte, x.hotel, ...(x.cron || []).map(c => c.a)].join(' ')).includes(q));
  isGeneric = !hitDia;
  outHtml = hitDia
   ? `<b>Encontrado no Dia ${hitDia.dia} (${esc(hitDia.base)}):</b> ${esc(hitDia.foco)}<br>${esc(hitDia.dica || hitDia.transporte)}<br><button type="button" class="mini-btn" style="margin-top:8px" id="btn-ask-go-dia">Ir para Dia ${hitDia.dia}</button>`
   : `Não encontrei resposta exata para "${esc(rawStr)}". Tente: <b>gastar hoje</b>, <b>saída hotel</b>, <b>saque</b>, <b>mala</b>, <b>3L</b>, <b>tax-free</b>, <b>Disney</b>, <b>Shinkansen</b> ou <b>emergência</b>.`;
  return {
   isGeneric,
   html: outHtml,
   bind: rootEl => { if (hitDia) rootEl?.querySelector('#btn-ask-go-dia')?.addEventListener('click', () => { try { setModalOpen('global-search-modal', false); } catch (_) {} setSelectedDia(hitDia.dia); }); }
  };
 }
 return {isGeneric: false, html: outHtml, bind: bindActions};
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
 const mealsArr = d.mealsRich || [];
 $('hoje-meals-count').textContent = `${mealsArr.length} ${mealsArr.length === 1 ? 'sugestão' : 'sugestões'}`;
 {
  const HOTEL_COORD = {
   'Tóquio': { lat: 35.6722, lng: 139.7689, label: 'hotel em Ginza' },
   'Quioto': { lat: 35.0037, lng: 135.7595, label: 'hotel em Shijo-Karasuma' },
   'Osaka': { lat: 34.6659, lng: 135.5015, label: 'hotel em Namba' },
   'Voo': { lat: 34.6659, lng: 135.5015, label: 'hotel em Namba' }
  };
  const SPOT_META = [
   ['Yakiniku Like', { key: 'yakiniku-like', c: 'Tóquio', p: 1, t: ['almoco', 'jantar'], lat: 35.6914, lng: 139.7005, area: 'Shinjuku / Shibuya', cat: 'Yakiniku', img: 'yakiniku' }],
   ['Yakiniku Jumbo', { key: 'yakiniku-jumbo', c: 'Tóquio', p: 3, t: ['jantar'], lat: 35.7082, lng: 139.7604, area: 'Hongo · Tóquio', cat: 'Wagyu A5', img: 'wagyu' }],
   ['Yakiniku M', { key: 'yakiniku-m', c: 'Osaka', p: 3, t: ['jantar'], lat: 34.6681, lng: 135.5026, area: 'Hozenji · Namba', cat: 'Matsusaka Beef', img: 'wagyu' }],
   ['Maisen', { key: 'maisen', c: 'Tóquio', p: 2, t: ['almoco', 'jantar'], lat: 35.6673, lng: 139.7115, area: 'Aoyama', cat: 'Tonkatsu', img: 'tonkatsu' }],
   ['Katsukura', { key: 'katsukura', c: 'Quioto', p: 2, t: ['almoco', 'jantar'], lat: 35.0089, lng: 135.7679, area: 'Sanjo / Station', cat: 'Tonkatsu', img: 'tonkatsu' }],
   ['Kushikatsu Daruma', { key: 'kushikatsu-daruma', c: 'Osaka', p: 1, t: ['almoco', 'jantar'], lat: 34.6686, lng: 135.5021, area: 'Namba / Shinsekai', cat: 'Kushikatsu', img: 'kushikatsu' }],
   ['Kaneko Hannosuke', { key: 'kaneko-hannosuke', c: 'Tóquio', p: 1, t: ['almoco', 'jantar'], lat: 35.6855, lng: 139.7745, area: 'Nihonbashi', cat: 'Tendon', img: 'tempura' }],
   ['Shin Udon', { key: 'shin-udon', c: 'Tóquio', p: 1, t: ['almoco', 'jantar'], lat: 35.6868, lng: 139.6968, area: 'Shinjuku', cat: 'Udon', img: 'udon' }],
   ['CoCo Ichibanya', { key: 'coco-ichi', c: 'Todos', p: 1, t: ['almoco', 'jantar'], lat: 35.6736, lng: 139.7668, coordsByCity: { 'Tóquio': [35.6736, 139.7668], 'Quioto': [35.0045, 135.7632], 'Osaka': [34.6672, 135.5020] }, area: 'Rede · Curry', cat: 'Katsu Curry', img: 'curry' }],
   ['Fuunji', { key: 'fuunji', c: 'Tóquio', p: 1, t: ['almoco', 'jantar'], lat: 35.6865, lng: 139.6974, area: 'Shinjuku', cat: 'Tsukemen', img: 'tsukemen' }],
   ['Ramen Sen no Kaze', { key: 'sen-no-kaze', c: 'Quioto', p: 1, t: ['almoco', 'jantar'], lat: 35.0052, lng: 135.7676, area: 'Kawaramachi', cat: 'Ramen', img: 'ramen-kyoto' }],
   ['Uobei', { key: 'uobei', c: 'Tóquio', p: 1, t: ['almoco', 'jantar'], lat: 35.6596, lng: 139.6987, area: 'Shibuya', cat: 'Sushi Express', img: 'sushi' }],
   ['Sushiro', { key: 'sushiro', c: 'Todos', p: 1, t: ['almoco', 'jantar'], lat: 35.6602, lng: 139.6992, coordsByCity: { 'Tóquio': [35.6602, 139.6992], 'Quioto': [35.0056, 135.7688], 'Osaka': [34.6658, 135.5030] }, area: 'Kaiten-zushi', cat: 'Sushi', img: 'sushi' }],
   ['Takoyaki Wanaka', { key: 'takoyaki-wanaka', c: 'Osaka', p: 1, t: ['manha', 'almoco', 'jantar'], lat: 34.6650, lng: 135.5042, area: 'Namba', cat: 'Takoyaki', img: 'osaka-street', enhance: 'takoyaki' }],
   ['Kukuru', { key: 'kukuru', c: 'Osaka', p: 1, t: ['almoco', 'jantar'], lat: 34.6688, lng: 135.5023, area: 'Dotonbori', cat: 'Takoyaki', img: 'osaka-street', enhance: 'takoyaki' }],
   ['Mizuno', { key: 'mizuno', c: 'Osaka', p: 2, t: ['almoco', 'jantar'], lat: 34.6685, lng: 135.5026, area: 'Dotonbori', cat: 'Okonomiyaki', img: 'okonomiyaki' }],
   ['Chibo', { key: 'chibo', c: 'Osaka', p: 2, t: ['almoco', 'jantar'], lat: 34.6687, lng: 135.5034, area: 'Dotonbori', cat: 'Okonomiyaki', img: 'okonomiyaki' }],
   ['Mitchan', { key: 'mitchan', c: 'Hiroshima', p: 1, t: ['almoco', 'jantar'], lat: 34.3941, lng: 132.4631, area: 'Hiroshima', cat: 'Okonomiyaki', img: 'okonomiyaki' }],
   ['Sukiya', { key: 'sukiya', c: 'Todos', p: 1, t: ['manha', 'almoco', 'jantar'], lat: 35.6730, lng: 139.7705, coordsByCity: { 'Tóquio': [35.6730, 139.7705], 'Quioto': [35.0042, 135.7601], 'Osaka': [34.6665, 135.5008] }, area: '24h · Rede', cat: 'Gyudon', img: 'gyudon' }],
   ['Ichiran', { key: 'ichiran', c: 'Todos', p: 1, t: ['manha', 'almoco', 'jantar'], lat: 35.6608, lng: 139.7001, coordsByCity: { 'Tóquio': [35.6608, 139.7001], 'Quioto': [35.0055, 135.7668], 'Osaka': [34.6691, 135.5025] }, area: 'Cabines · 24h', cat: 'Tonkotsu Ramen', img: 'ramen' }],
   ['Nishiki', { key: 'nishiki-market', c: 'Quioto', p: 1, t: ['manha', 'almoco'], lat: 35.0050, lng: 135.7649, area: 'Centro · Quioto', cat: 'Mercado', img: 'market' }],
   ['Okonomimura', { key: 'okonomimura', c: 'Hiroshima', p: 1, t: ['almoco', 'jantar'], lat: 34.3910, lng: 132.4619, area: 'Hiroshima', cat: 'Okonomiyaki', img: 'okonomiyaki' }],
   ['Tobiushi', { key: 'tobiushi', c: 'Tóquio', p: 3, t: ['almoco', 'jantar'], lat: 35.7021, lng: 139.7448, area: 'Iidabashi', cat: 'Wagyu', img: 'wagyu' }],
   ['Age.3', { key: 'age3-harajuku', c: 'Tóquio', p: 1, t: ['manha', 'almoco'], lat: 35.6702, lng: 139.7057, area: 'Harajuku', cat: 'Sando Doce', img: 'harajuku-sweets', enhance: 'sando' }],
   ['Midori Sushi', { key: 'midori-sushi', c: 'Tóquio', p: 2, t: ['almoco', 'jantar'], lat: 35.6852, lng: 139.7740, area: 'Nihonbashi', cat: 'Sushi', img: 'sushi' }],
   ['Tsukiji Sushi Yamaharu', { key: 'tsukiji-yamaharu', c: 'Tóquio', p: 2, t: ['manha', 'almoco'], lat: 35.6654, lng: 139.7707, area: 'Tsukiji', cat: 'Sushi Fresco', img: 'sushi' }],
   ['Wagyu Idaten', { key: 'wagyu-idaten', c: 'Tóquio', p: 3, t: ['almoco', 'jantar'], lat: 35.6596, lng: 139.7016, area: 'Shibuya', cat: 'Wagyu', img: 'yakiniku' }],
   ['Men-ya Inoichi', { key: 'men-ya-inoichi', c: 'Quioto', p: 2, t: ['almoco', 'jantar'], lat: 35.0024, lng: 135.7669, area: 'Shijo / Kawaramachi', cat: 'Dashi Ramen', img: 'shoyu-ramen' }],
   ['Tsujiri', { key: 'tsujiri', c: 'Quioto', p: 2, t: ['manha', 'almoco'], lat: 35.0038, lng: 135.7745, area: 'Gion / Station', cat: 'Matcha Parfait', img: 'market', enhance: 'matcha' }],
   ['Cremia', { key: 'cremia', c: 'Osaka', p: 1, t: ['manha', 'almoco', 'jantar'], lat: 34.6689, lng: 135.5015, area: 'Dotonbori', cat: 'Soft Serve', img: 'dotonbori-night', enhance: 'softserve' }],
   ['Rikuro', { key: 'rikuro', c: 'Osaka', p: 1, t: ['manha', 'almoco', 'jantar'], lat: 34.6659, lng: 135.5017, area: 'Namba', cat: 'Cheesecake', img: 'dotonbori-night', enhance: 'cheesecake' }]
  ];
  const REMOTE_FOOD_ENHANCE = {
   takoyaki: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Takoyaki_by_yomi955.jpg/640px-Takoyaki_by_yomi955.jpg',
   cheesecake: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Souffl%C3%A9-style_cheesecake_001.jpg/640px-Souffl%C3%A9-style_cheesecake_001.jpg',
   softserve: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Soft_Ice_cream.jpg/640px-Soft_Ice_cream.jpg',
   konbini: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Japanese_rice_balls_%28onigiri%29.jpg/640px-Japanese_rice_balls_%28onigiri%29.jpg',
   parfait: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Parfait_samples_by_pinguino_in_Osaka%2C_Japan.jpg/640px-Parfait_samples_by_pinguino_in_Osaka%2C_Japan.jpg',
   matcha: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Gr%C3%BCner_Tee%2C_Matcha.jpg/640px-Gr%C3%BCner_Tee%2C_Matcha.jpg',
   burger: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Cheeseburger.jpg/640px-Cheeseburger.jpg',
   sando: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/2014_0531_Cr%C3%A8me_br%C3%BBl%C3%A9e_Doi_Mae_Salong_%28cropped%29.jpg/640px-2014_0531_Cr%C3%A8me_br%C3%BBl%C3%A9e_Doi_Mae_Salong_%28cropped%29.jpg'
  };
  const getMealPhoto = ml => {
   const n = norm([ml?.local, ml?.detalhe, ml?.turno].filter(Boolean).join(' '));
   const p = (slug, enhance) => ({ src: './assets/food/' + slug + '.webp', enhance: enhance || '' });
   if (n.includes('age.3') || n.includes('brulee') || n.includes('cream brulee')) return p('harajuku-sweets', 'sando');
   if (n.includes('cremia') || n.includes('soft-serve') || n.includes('soft serve')) return p('dotonbori-night', 'softserve');
   if (n.includes('rikuro') || n.includes('cheesecake')) return p('dotonbori-night', 'cheesecake');
   if (n.includes('saint sawai') || n.includes('manga')) return p('harajuku-sweets', 'parfait');
   if (n.includes('tsujiri') || n.includes('nakamura') || n.includes('matcha') || n.includes('nakatanidou') || n.includes('mochi')) return p('market', 'matcha');
   if (n.includes('wagyu') || n.includes('tobiushi') || n.includes('jumbo') || n.includes('matsusaka')) return p('wagyu');
   if (n.includes('yakiniku')) return p('yakiniku');
   if (n.includes('tonkatsu') || n.includes('maisen') || n.includes('katsukura')) return p('tonkatsu');
   if (n.includes('kushikatsu') || n.includes('daruma')) return p('kushikatsu');
   if (n.includes('tempura') || n.includes('tendon') || n.includes('kaneko')) return p('tempura');
   if (n.includes('tsukemen') || n.includes('fuunji')) return p('tsukemen');
   if (n.includes('inoichi') || n.includes('sakurai') || n.includes('shoyu') || n.includes('dashi')) return p('shoyu-ramen');
   if (n.includes('ramen') || n.includes('ichiran') || n.includes('sen no kaze') || n.includes('ramen koji')) return p('ramen');
   if (n.includes('udon') || n.includes('houtou') || n.includes('soba') || n.includes('omen')) return p('udon');
   if (n.includes('curry') || n.includes('hungry bear') || n.includes('owakudani') || n.includes('coco')) return p('curry');
   if (n.includes('mirai') || n.includes('atum') || n.includes('maguro') || n.includes('shirasu')) return p('maguro-don');
   if (n.includes('sushi') || n.includes('sushiro') || n.includes('uobei') || n.includes('midori') || n.includes('yamaharu') || n.includes('tsukiji')) return p('sushi');
   if (n.includes('sukiya') || n.includes('matsuya') || n.includes('gyudon') || n.includes('donburi')) return p('gyudon');
   if (n.includes('takoyaki') || n.includes('wanaka') || n.includes('kukuru')) return p('osaka-street', 'takoyaki');
   if (n.includes('okonomiyaki') || n.includes('okonomimura') || n.includes('mizuno') || n.includes('chibo') || n.includes('mitchan')) return p('okonomiyaki');
   if (n.includes('burger') || n.includes('andra') || n.includes('snuggly') || n.includes('kinopio')) return p('ginza-dining', 'burger');
   if (n.includes('konbini') || n.includes('sotetsu') || n.includes('hotel') || n.includes('padaria') || n.includes('voo') || n.includes('onigiri') || n.includes('cafe')) return p('ginza-dining', 'konbini');
   if (n.includes('nishiki') || n.includes('depachika') || n.includes('anago') || n.includes('aeroporto') || n.includes('kix')) return p('market');
   if (n.includes('dotonbori') || n.includes('namba') || n.includes('citywalk')) return p('dotonbori-night');
   return p('ginza-dining');
  };
  const haversineKm = (a1, o1, a2, o2) => {
   const R = 6371, dLat = (a2 - a1) * Math.PI / 180, dLon = (o2 - o1) * Math.PI / 180;
   const x = Math.sin(dLat / 2) ** 2 + Math.cos(a1 * Math.PI / 180) * Math.cos(a2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
   return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  };
  const getMeta = g => {
   const nome = String(g?.nome || '');
   for (const [k, v] of SPOT_META) {
    if (nome.includes(k)) return v;
   }
   const hk = HOTEL_COORD[d.base] || HOTEL_COORD['Tóquio'];
   return { key: norm(nome), c: d.base, p: 2, t: ['almoco', 'jantar'], lat: hk.lat, lng: hk.lng, area: d.base, cat: 'Gastronomia', img: 'ginza-dining' };
  };
  if (window.__mealsLastDia !== d.dia) {
   window.__mealsLastDia = d.dia;
   window.__mealsShowAll = false;
  }
  window.__mealPriceF = window.__mealPriceF || 0;
  const paintSmartMeals = () => {
   const ml = $('meal-list');
   if (!ml) return;
   let box = $('smart-meals-box');
   if (!box) {
    ml.innerHTML = '<div id="smart-meals-box"></div>';
    box = $('smart-meals-box');
   }
   const jstH = getTokyoNow().hour;
   const defaultTurn = jstH < 11 ? 'manha' : jstH < 16 ? 'almoco' : 'jantar';
   if (!window.__mealTurn) window.__mealTurn = defaultTurn;
   const curTurn = window.__mealTurn;
   const targetH = curTurn === 'manha' ? 9 : curTurn === 'almoco' ? 13 : 19;
   const nearStep = (d.cron || []).reduce((best, c) => {
    const ch = parseInt(String(c.h || '12').split(':')[0], 10) || 12;
    const diff = Math.abs(ch - targetH);
    return (!best || diff < best.diff) ? { c, diff } : best;
   }, null)?.c;
   const pickKey = d.dia + '-' + curTurn;
   if (!E.mealPick) E.mealPick = {};
   const pickedName = E.mealPick[pickKey] || '';
   const cityKey = d.base === 'Voo' ? 'Osaka' : d.base;
   const hotelAnchor = HOTEL_COORD[cityKey] || HOTEL_COORD['Tóquio'];

   // Deduplicate GUIAS.gastronomia by canonical spot key (preserving richest description)
   const dedupMap = new Map();
   for (const g of (GUIAS.gastronomia || [])) {
    const mt = getMeta(g);
    const prev = dedupMap.get(mt.key);
    if (!prev || (g.desc || '').length > (prev.g.desc || '').length) {
     dedupMap.set(mt.key, { g, mt });
    }
   }
   const cityPool = [...dedupMap.values()].filter(({ mt }) =>
    mt.c === cityKey || mt.c === 'Todos' || (d.dia === 19 && mt.c === 'Hiroshima')
   ).map(({ g, mt }) => {
    const cityCoords = mt.coordsByCity && mt.coordsByCity[cityKey];
    return { g, mt, lat: cityCoords ? cityCoords[0] : mt.lat, lng: cityCoords ? cityCoords[1] : mt.lng };
   });

   let refGeo = window.__userGeo ? { lat: window.__userGeo.lat, lng: window.__userGeo.lng, isGps: true } : null;
   let refLabel = refGeo ? 'da sua localização (GPS)' : '';
   if (!refGeo) {
    const sc = nearStep && Array.isArray(nearStep.coords) && nearStep.coords.length === 2 ? nearStep.coords : null;
    const stepHasNearbySpot = sc && cityPool.some(s => haversineKm(sc[0], sc[1], s.lat, s.lng) < 25);
    if (stepHasNearbySpot) {
     refGeo = { lat: sc[0], lng: sc[1], isGps: false };
     const rawStepName = String(nearStep.mapNome || nearStep.a || '').split('(')[0].trim();
     const shortStep = rawStepName.length > 34 ? rawStepName.slice(0, 32).trim() + '…' : rawStepName;
     refLabel = 'de ' + (shortStep || 'etapa do dia');
    } else {
     refGeo = { lat: hotelAnchor.lat, lng: hotelAnchor.lng, isGps: false };
     refLabel = 'do ' + hotelAnchor.label;
    }
   }

   const pf = window.__mealPriceF || 0;
   const allBasePool = refGeo.isGps
    ? [...dedupMap.values()].map(({ g, mt }) => {
       const cityCoords = mt.coordsByCity && mt.coordsByCity[cityKey];
       return { g, mt, lat: cityCoords ? cityCoords[0] : mt.lat, lng: cityCoords ? cityCoords[1] : mt.lng };
      })
    : cityPool;

   const scored = allBasePool.map(x => {
    const dist = haversineKm(refGeo.lat, refGeo.lng, x.lat, x.lng);
    const turnMatch = x.mt.t.includes(curTurn);
    return { g: x.g, mt: x.mt, lat: x.lat, lng: x.lng, dist, turnMatch };
   });

   const countsByPrice = {
    0: scored.length,
    1: scored.filter(x => x.mt.p === 1).length,
    2: scored.filter(x => x.mt.p === 2).length,
    3: scored.filter(x => x.mt.p === 3).length
   };

   const filteredAll = scored
    .filter(x => pf === 0 || x.mt.p === pf)
    .sort((a, b) => (b.turnMatch - a.turnMatch) || (a.dist - b.dist));

   const showAll = !!window.__mealsShowAll;
   const items = showAll ? filteredAll : filteredAll.slice(0, 6);
   const hiddenCount = Math.max(0, filteredAll.length - items.length);

   const pLbl = p => p === 1 ? '¥ Barato' : p === 2 ? '¥¥ Médio' : '¥¥¥ Especial';
   const calcBearing = (a1, o1, a2, o2) => {
    const r = Math.PI / 180, y = Math.sin((o2 - o1) * r) * Math.cos(a2 * r), x = Math.cos(a1 * r) * Math.sin(a2 * r) - Math.sin(a1 * r) * Math.cos(a2 * r) * Math.cos((o2 - o1) * r);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
   };
   const dLbl = (km, sp) => {
    const walk = Math.max(1, Math.round(km * 12));
    const brg = refGeo.isGps && sp ? Math.round(calcBearing(refGeo.lat, refGeo.lng, sp.lat, sp.lng)) : null;
    const arr = brg !== null ? '<svg class="sm-brg-ico" data-bearing="' + brg + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 19 21 12 17 5 21 12 2"/></svg>' : '';
    if (km < 0.08) return arr + 'A poucos passos';
    if (km < 1) return arr + '~' + Math.round(km * 1000) + 'm · ' + walk + ' min';
    if (km < 2.5) return arr + '~' + km.toFixed(1).replace('.', ',') + ' km · ' + walk + ' min';
    if (km < 25) return arr + '~' + km.toFixed(1).replace('.', ',') + ' km';
    return sp?.mt?.area || 'Outra área';
   };

   const TURN_ICONS = {
    manha: '<svg class="sm-turn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v4"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>',
    almoco: '<svg class="sm-turn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    jantar: '<svg class="sm-turn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>'
   };
   const CLOCK_SVG = '<svg class="sm-meta-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

   const isManhaPlan = m => { const tn = norm(m.turno || ''); return tn.includes('cafe') || tn.includes('manha'); };
   const isAlmocoPlan = m => { const tn = norm(m.turno || ''); return tn.includes('almoco') || (tn.includes('lanche') && !tn.includes('manha')) || tn.includes('sobremesa') || tn.includes('tarde') || tn.includes('matcha'); };
   const turnPlans = mealsArr.filter(m => {
    if (curTurn === 'manha') return isManhaPlan(m);
    if (curTurn === 'almoco') return isAlmocoPlan(m);
    const tn = norm(m.turno || '');
    return tn.includes('jantar') || (!isManhaPlan(m) && !isAlmocoPlan(m));
   });

   const planHtml = turnPlans.length
    ? turnPlans.map(tp => {
       const ph = getMealPhoto(tp);
       const isPicked = pickedName === tp.local;
       const enhAttr = ph.enhance ? ' data-food-enhance="' + esc(ph.enhance) + '"' : '';
       return '<article class="sm-plan-card' + (isPicked ? ' picked' : '') + '">'
        + '<div class="sm-plan-hero">'
        + '<img class="sm-hero-img" src="' + esc(ph.src) + '"' + enhAttr + ' alt="' + esc(tp.local) + '" loading="eager" decoding="async">'
        + '<div class="sm-hero-scrim"></div>'
        + '<div class="sm-hero-top">'
        + '<span class="sm-plan-tag">Sugestão do roteiro · ' + esc(tp.turno) + '</span>'
        + (isPicked ? '<span class="sm-picked-badge">' + svgIcon('check', 'ui-ico-sm') + '<span>Escolhido</span></span>' : '')
        + '</div>'
        + '<h4 class="sm-plan-title">' + esc(tp.local) + '</h4>'
        + '</div>'
        + '<div class="sm-plan-body">'
        + (tp.detalhe ? '<p class="sm-plan-desc">' + esc(tp.detalhe) + '</p>' : '')
        + ((tp.horario || tp.pagamento)
           ? '<div class="sm-plan-meta">'
             + (tp.horario ? '<span class="sm-meta-pill">' + CLOCK_SVG + '<span>' + esc(tp.horario) + '</span></span>' : '')
             + (tp.pagamento ? '<span class="sm-meta-pill">' + svgIcon('card', 'sm-meta-ico') + '<span>' + esc(tp.pagamento) + '</span></span>' : '')
             + '</div>'
           : '')
        + '<div class="sm-actions">'
        + '<button type="button" class="sm-pick-btn' + (isPicked ? ' picked' : '') + '" data-sm-pick="' + esc(tp.local) + '">' + (isPicked ? svgIcon('check', 'ui-ico-sm') + '<span>Escolhido no roteiro</span>' : '<span>Escolher para este turno</span>') + '</button>'
        + (tp.url ? '<a class="sm-map-btn" href="' + esc(tp.url) + '" target="_blank" rel="noopener noreferrer">' + PIN_SVG + '<span>Maps</span></a>' : '')
        + '</div>'
        + '</div>'
        + '</article>';
      }).join('')
    : (nearStep ? '<div class="sm-ctx-strip">' + svgIcon('mapPin', 'ui-ico-sm') + '<span>Perto da etapa (' + esc(nearStep.h) + '): ' + esc(nearStep.mapNome || nearStep.a.split('(')[0].trim()) + ' · ' + esc(cityKey) + '</span></div>' : '');

   box.innerHTML = '<div class="sm-turn-bar" role="tablist" aria-label="Turno da refeição">'
    + [['manha', 'Manhã'], ['almoco', 'Almoço'], ['jantar', 'Jantar']].map(([k, l]) => {
       const hasPick = !!E.mealPick[d.dia + '-' + k];
       return '<button type="button" role="tab" aria-selected="' + (curTurn === k ? 'true' : 'false') + '" class="sm-turn-btn' + (curTurn === k ? ' active' : '') + '" data-sm-turn="' + k + '">'
        + TURN_ICONS[k]
        + '<span>' + l + '</span>'
        + (hasPick ? '<span class="sm-turn-dot" aria-label="Refeição escolhida"></span>' : '')
        + '</button>';
      }).join('')
    + '</div>'
    + planHtml
    + '<div class="sm-head">'
    + '<div class="sm-head-copy"><span class="sm-head-lbl">Outras opções · ' + esc(refGeo.isGps ? 'Por perto (GPS)' : cityKey) + '</span><small class="sm-head-sub">Perto ' + esc(refLabel) + '</small></div>'
    + '<button type="button" class="sm-gps-btn' + (refGeo.isGps ? ' active' : '') + '" id="btn-sm-gps">' + svgIcon('compass', 'ui-ico-sm') + '<span>' + (refGeo.isGps ? 'GPS ativo' : 'Perto de mim') + '</span></button>'
    + '</div>'
    + '<div class="sm-chips" role="tablist" aria-label="Filtro por faixa de preço">'
    + [0, 1, 2, 3].map(v => '<button type="button" role="tab" aria-selected="' + (pf === v ? 'true' : 'false') + '" class="sm-chip' + (pf === v ? ' active' : '') + '" data-sm-p="' + v + '">' + (v === 0 ? ('Todos · ' + countsByPrice[0]) : pLbl(v)) + '</button>').join('')
    + '</div>'
    + '<div class="sm-list">'
    + (items.length ? items.map(x => {
       const isPicked = pickedName === x.g.nome;
       const localSrc = './assets/food/' + x.mt.img + '.webp';
       const enhAttr = x.mt.enhance ? ' data-food-enhance="' + esc(x.mt.enhance) + '"' : '';
       const isNear = x.dist < 1.5;
       return '<article class="sm-card' + (isPicked ? ' picked' : '') + '">'
        + '<div class="sm-card-media">'
        + '<img class="sm-hero-img" src="' + localSrc + '"' + enhAttr + ' alt="' + esc(x.mt.cat || x.g.nome) + '" loading="lazy" decoding="async">'
        + '<div class="sm-hero-scrim"></div>'
        + '<div class="sm-hero-top">'
        + '<span class="sm-cat-badge">' + esc(x.mt.cat || 'Local') + '</span>'
        + (isPicked ? '<span class="sm-picked-badge">' + svgIcon('check', 'ui-ico-sm') + '<span>Escolhido</span></span>' : '')
        + '</div>'
        + '<div class="sm-hero-bot">'
        + '<span class="sm-price-badge p' + x.mt.p + '"><i class="sm-price-dot"></i><span>' + pLbl(x.mt.p) + '</span></span>'
        + '<span class="sm-dist-badge' + (isNear ? ' near' : '') + '">' + dLbl(x.dist, x) + '</span>'
        + '</div>'
        + '</div>'
        + '<div class="sm-card-body">'
        + '<div class="sm-card-head"><h4 class="sm-name">' + esc(x.g.nome) + '</h4>' + (x.mt.area ? '<span class="sm-area">' + svgIcon('mapPin', 'sm-area-ico') + '<span>' + esc(x.mt.area) + '</span></span>' : '') + '</div>'
        + '<p class="sm-desc">' + esc(x.g.desc) + '</p>'
        + '<div class="sm-actions">'
        + '<button type="button" class="sm-pick-btn' + (isPicked ? ' picked' : '') + '" data-sm-pick="' + esc(x.g.nome) + '">' + (isPicked ? svgIcon('check', 'ui-ico-sm') + '<span>Escolhido</span>' : '<span>Escolher</span>') + '</button>'
        + '<a class="sm-map-btn" href="' + esc(x.g.url) + '" target="_blank" rel="noopener noreferrer">' + PIN_SVG + '<span>Maps</span></a>'
        + '</div>'
        + '</div>'
        + '</article>';
      }).join('') : '<div class="sm-empty">Nenhuma opção nessa faixa de preço em ' + esc(cityKey) + '.</div>')
    + '</div>'
    + (hiddenCount > 0
       ? '<button type="button" class="sm-more-btn" id="btn-sm-more">Ver mais opções (+' + hiddenCount + ')</button>'
       : (showAll && filteredAll.length > 6 ? '<button type="button" class="sm-more-btn" id="btn-sm-more">Mostrar apenas as 6 principais</button>' : ''));

   if (location.protocol === 'https:' && navigator.onLine !== false) {
    box.querySelectorAll('img[data-food-enhance]').forEach(im => {
     const k = im.dataset.foodEnhance;
     const url = REMOTE_FOOD_ENHANCE[k];
     if (!url) return;
     const p = new Image();
     p.referrerPolicy = 'no-referrer';
     p.onload = () => { if (p.naturalWidth >= 200 && im.isConnected) im.src = url; };
     p.src = url;
    });
   }
   box.querySelectorAll('[data-sm-turn]').forEach(b => {
    b.onclick = () => { window.__mealTurn = b.dataset.smTurn; paintSmartMeals(); };
   });
   box.querySelectorAll('[data-sm-pick]').forEach(b => {
    b.onclick = () => {
     const nm = b.dataset.smPick;
     E.mealPick[pickKey] = (E.mealPick[pickKey] === nm ? '' : nm);
     save();
     paintSmartMeals();
     showToast(E.mealPick[pickKey] ? ('Escolhido: ' + nm) : 'Escolha removida');
    };
   });
   box.querySelectorAll('[data-sm-p]').forEach(b => {
    b.onclick = () => { window.__mealPriceF = Number(b.dataset.smP); window.__mealsShowAll = false; paintSmartMeals(); };
   });
   const mb = $('btn-sm-more');
   if (mb) mb.onclick = () => { window.__mealsShowAll = !window.__mealsShowAll; paintSmartMeals(); };
   const gb = $('btn-sm-gps');
   if (gb) gb.onclick = () => {
    if (window.__userGeo) {
     window.__userGeo = null;
     paintSmartMeals();
     showToast('Ordenação voltou para a etapa do roteiro');
     return;
    }
    if (!navigator.geolocation) { showToast('GPS não disponível neste navegador'); return; }
    gb.textContent = 'Buscando GPS…';
    navigator.geolocation.getCurrentPosition(pos => {
     window.__userGeo = { lat: pos.coords.latitude, lng: pos.coords.longitude, isGps: true };
     paintSmartMeals();
     showToast('Restaurantes ordenados pela sua localização!');
    }, () => {
     gb.innerHTML = svgIcon('compass', 'ui-ico-sm') + '<span>Perto de mim</span>';
     showToast('Permita o GPS para ordenar por distância real');
    }, { timeout: 7000 });
   };
  };
  paintSmartMeals();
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
function scoreSearchMatch(d, tokens) {
 if (!tokens.length) return 1;
 const foco = norm(d.foco), base = norm(d.base);
 const extra = norm([d.dica, d.transporte, d.koyo, d.hotel, d.refeicoes, d.manter, ...(d.cron || []).map(c => c.a + ' ' + (c.mapNome || ''))].join(' '));
 let score = 0;
 for (const tk of tokens) {
  if (foco.includes(tk)) score += 5;
  else if (base.includes(tk)) score += 4;
  else if (extra.includes(tk)) score += 2;
  else return 0;
 }
 return score;
}

function rtMin(txt, turno) {
 const m = String(txt || '').match(/(\d{1,2}):(\d{2})/);
 if (m) return Number(m[1]) * 60 + Number(m[2]);
 const t = norm(turno || '');
 if (t.includes('cafe')) return 450;
 if (t.includes('almoco')) return 720;
 if (t.includes('jantar')) return 1140;
 if (t.includes('sobremesa') || t.includes('lanche')) return 900;
 return 99999;
}

function formatStepByStep(txt) {
 const raw = String(txt || '').trim();
 if (!raw) return '<ol class="step-by-step"><li>Siga a orientação desta etapa.</li></ol>';
 const ABBREV_RE = /(?:^|[\s(\/])(?:ref|est|aprox|min|máx|max|mín|ex|obs|etc|sr|sra|dr|av|jr|st|mt|vs|n|tel|cap|pág|pag|vol|seg|ter|qua|qui|sex|sáb|sab|dom|jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\.$/i;
 const SEQ_VERB_RE = /^(?:caminhe|pegue|siga|suba|desça|desca|volte|retorne|almoce|jante|entre|saia|passe|troque|ative|embarque|deixe|aproveite|visite|compre|faça|faca|envie|confirme|finalize|explore|tome|retire|despache)\b/i;

 const out = [];
 let cur = '';
 let depth = 0;
 for (let i = 0; i < raw.length; i++) {
  const ch = raw[i];
  if (ch === '(' || ch === '[') depth++;
  else if ((ch === ')' || ch === ']') && depth > 0) depth--;

  if (depth === 0 && ch === ';' && i + 1 < raw.length && /\s/.test(raw[i + 1])) {
   if (cur.trim()) out.push(cur.trim());
   cur = '';
   while (i + 1 < raw.length && /\s/.test(raw[i + 1])) i++;
   continue;
  }
  cur += ch;
  if (depth === 0 && (ch === '.' || ch === '!' || ch === '?') && i + 1 < raw.length && /\s/.test(raw[i + 1])) {
   if (ch === '.' && (ABBREV_RE.test(cur) || /\b[A-Z]\.$/.test(cur))) continue;
   let j = i + 1;
   while (j < raw.length && /\s/.test(raw[j])) j++;
   if (ch === '.' && /^[a-zà-ú]/.test(raw[j] || '')) continue;
   if (cur.trim()) out.push(cur.trim());
   cur = '';
   i = j - 1;
  }
 }
 if (cur.trim()) out.push(cur.trim());

 let finalParts = out;
 if (finalParts.length === 1) {
  const one = finalParts[0];
  const pieces = [];
  let buf = '';
  let d = 0;
  for (let i = 0; i < one.length; i++) {
   const ch = one[i];
   if (ch === '(' || ch === '[') d++;
   else if ((ch === ')' || ch === ']') && d > 0) d--;
   if (d === 0 && one.slice(i, i + 3) === ' e ' && buf.trim().length >= 28 && !/\b(?:ou|—\s*ou)\b[^.!?]*$/i.test(buf)) {
    const rest = one.slice(i + 3).trim();
    if (rest.length >= 22 && SEQ_VERB_RE.test(rest)) {
     pieces.push(buf.trim());
     buf = '';
     i += 2;
     continue;
    }
   }
   buf += ch;
  }
  if (buf.trim()) pieces.push(buf.trim());
  if (pieces.length > 1) finalParts = pieces;
 }

 const parts = finalParts
  .map(p => p.replace(/^\d+[.)]\s*/, '').replace(/(:\s*)1\)\s*/, '$1').trim())
  .filter(p => p.length > 2)
  .map(p => {
   let t = /^[a-zà-ú]/.test(p) ? p[0].toUpperCase() + p.slice(1) : p;
   if (!/[.!?]$/.test(t) && !/[.!?][)"'”]$/.test(t)) t += '.';
   return t;
  });

 if (!parts.length) return '<ol class="step-by-step"><li>' + esc(raw) + '</li></ol>';
 return '<ol class="step-by-step">' + parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ol>';
}
function rtTimeline(d) {
 const it = [];
 (d.cron || []).forEach((c, i) => it.push({m: rtMin(c.h), o: i, k: 'c', c}));
 (d.mealsRich || []).forEach((x, i) => it.push({m: rtMin(x.horario, x.turno), o: 100 + i, k: 'm', c: x}));
 it.sort((a, b) => a.m - b.m || a.o - b.o);
 return it.map(x => {
  const c = x.c;
  if (x.k === 'm') {
   return `<div class="rt-tl-it meal"><div class="rt-dot">${svgIcon('meal', 'ui-ico-sm')}</div><div class="rt-tl-c"><div class="rt-tl-top"><span class="rt-time">${esc(c.horario || '')}</span><span class="rt-tag">${esc(c.turno)}</span></div><h5>${esc(c.local)}</h5><p>${esc(c.detalhe)}</p><div class="rt-tl-ft">${c.pagamento ? `<span class="rt-pill">${esc(c.pagamento)}</span>` : ''}${c.url ? `<a class="rt-map" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${PIN_SVG}<span>Mapa</span></a>` : ''}</div></div></div>`;
  }
  const tr = /trem|metr|jr |linha|line|ônibus|onibus|shinkansen|skyliner|n'ex/i.test(c.a);
  return `<div class="rt-tl-it"><div class="rt-dot">${svgIcon(tr ? 'train' : 'ticket', 'ui-ico-sm')}</div><div class="rt-tl-c"><div class="rt-tl-top"><span class="rt-time">${esc(c.h)}</span></div><h5>${esc(c.a)}</h5><details class="rt-step-how" open><summary>Passo a passo</summary>${formatStepByStep(c.como)}</details><div class="rt-step-place"><div><span>Ponto no mapa</span><b>${esc(c.mapNome || 'Local indicado')}</b></div>${c.mapUrl ? `<a class="rt-map" href="${esc(c.mapUrl)}" target="_blank" rel="noopener noreferrer">${PIN_SVG}<span>Abrir mapa</span></a>` : ''}</div></div></div>`;
 }).join('');
}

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

function rtDayPanel(d) {
 const sb = d.stationBanner || {};
 const est = RT_PASSOS[d.dia] || [0, 0];
 const jpCity = CITY_JP[d.base] || '日本';
 const g = (l, v) => v ? `<div class="rt-g"><span>${l}</span><b>${esc(v)}</b></div>` : '';
 const al = [['Fuso e sono', d.fusoSono], ['Atenção tax-free', d.alertaTaxFree], ['Transição / voo', d.transicaoVoo], ['Nota', d.notaExcel]].filter(x => x[1]).map(x => `<div class="rt-note" style="margin:8px 0 0"><span>${x[0]}</span><p>${esc(x[1])}</p></div>`).join('');
 const lm = getTransitLineMeta(d.transporte + ' ' + (sb.trem || ''));
 const dayRes = (d.reservas || []).map((r, i) => {
  const st = getResStatus(`${d.dia}-${i}`, r);
  const stCls = st === 'confirmado' ? 'ok' : st === 'validar' ? 'warn' : st === 'na' ? 'muted' : 'pend';
  return `<button type="button" class="rt-res-pill ${stCls}" data-open-dados="reservas">
   <span class="rt-res-left">${svgIcon('ticket', 'ui-ico-sm')}<span>${esc(r.item.split('(')[0].trim())}</span></span>
   <span class="rt-res-st">${esc(RES_STATUS_META[st].label)}</span>
  </button>`;
 }).join('');
 const isFujiDay = d.dia === 6 || d.dia === 9;
 const wxFuji = (E.wx || {})[d.dia];
 const cloudVal = Number.isFinite(wxFuji?.cloud) ? wxFuji.cloud : (wxFuji ? (wxFuji.code <= 1 ? 15 : wxFuji.code <= 3 ? 45 : 85) : null);
 const fujiStatus = cloudVal === null ? '' : (cloudVal <= 30 ? 'Alta' : (cloudVal >= 65 ? 'Baixa (nublado)' : 'Parcial'));
 const fujiHtml = (isFujiDay && cloudVal !== null)
  ? `<div class="fuji-vis-strip ${cloudVal <= 30 ? 'good' : (cloudVal >= 65 ? 'bad' : 'mid')}">
      <div class="fuji-vis-left">
       <span class="fuji-vis-ico">${svgIcon('sun', 'ui-ico-sm')}</span>
       <span class="fuji-vis-copy"><b>Visibilidade Monte Fuji</b><small>Ref. nuvens · ${fujiStatus}</small></span>
      </div>
      <span class="fuji-vis-pct num">${cloudVal}% nuvens</span>
     </div>`
  : '';

 const transpBody = `<div class="rt-line" style="margin:0;border:none;padding:0;background:transparent">
  <div class="rt-line-h">
   <span class="rt-line-ic" style="${lm ? `background:${lm.color}22;color:${lm.color}` : ''}">${svgIcon('train', 'ui-ico')}</span>
   <div><b>${esc(d.plataforma || 'Transporte')}</b>${lm ? ` <span class="jr-capsule" style="color:${lm.color};border-color:${lm.color};margin-left:6px">${esc(lm.name)}</span>` : ''}<br><small>${esc(sb.trem || d.transporte)}</small></div>
  </div>
  ${sb.trem ? `<p class="rt-line-p">${esc(d.transporte)}</p>` : ''}
  <div class="rt-two">${g('Saída da estação', sb.saida || d.saidaEstacao)}${g('Coin lockers', sb.lockers)}</div>
  ${d.rotaGuia ? `<div class="rt-route-guide" style="margin:10px 0 0"><b>Rota recomendada</b><p>${esc(d.rotaGuia)}</p></div>` : ''}
 </div>`;

 const infoBody = `<div class="rt-info" style="margin:0">${g('Janela (est.)', d.horarios)}${g('Atrações', d.atrHorarios)}${g('Refeições', d.refeicoes)}${g('Pagamento', d.pagamento)}${g('Passes', d.passes)}${g('Hotel', d.hotel + (d.hotelEnd ? ' · ' + d.hotelEnd : ''))}</div>${al}`;

 const decBody = `${d.manter ? `<div class="rt-s ok"><span>Priorizar</span><p>${esc(d.manter)}</p></div>` : ''}
  ${d.cortar ? `<div class="rt-s bad"><span>Cortar se apertar</span><p>${esc(d.cortar)}</p></div>` : ''}
  ${d.dica ? `<div class="rt-s tip"><span>Dica do dia</span><div>${dicaHTML(d.dica)}</div></div>` : ''}
  ${d.planoB ? `<div class="rt-planob" style="margin:8px 0 0"><b>Plano B (chuva)</b><p>${esc(d.planoB)}</p></div>` : ''}`;

 const ru = buildDayFullRouteUrl(d);
 const hasCoords = (d.cron || []).some(c => Array.isArray(c.coords) && c.coords.length === 2);
 const mapsBody = `${hasCoords ? `<button type="button" class="route-chain-btn" data-rt-open-map="${d.dia}" style="margin-bottom:8px;background:var(--info-bg);border-color:var(--info-border);color:var(--info-ink)">${svgIcon('map', 'ui-ico')}<span>Abrir Dia ${d.dia} no mapa interativo</span></button>` : ''}${(d.mapLinks && d.mapLinks.length) ? `<div style="display:flex;flex-direction:column;gap:8px">${d.mapLinks.map(m => `<a class="ext-link-btn maps-action" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer"><span class="maps-action-mark">${PIN_SVG}</span><span>${esc(m.nome)}</span><span class="maps-action-tail">Abrir</span></a>`).join('')}</div>` : ''}${ru ? `<a class="route-chain-btn" href="${esc(ru)}" target="_blank" rel="noopener noreferrer">${PIN_SVG}<span>Abrir rota encadeada do Dia ${d.dia}</span></a>` : ''}`;

 const dObj = rtDate(d.dia);
 return `<div class="rt-hero-wrap">
   <button type="button" class="rt-hero-day-badge" onclick="openDayPicker()" aria-label="Trocar dia">
    <small>D${String(d.dia).padStart(2, '0')}</small>
    <b>${dObj.getDate()}</b>
    <small>${RT_WD[dObj.getDay()]}</small>
   </button>
   <div class="rt-hero-wx-overlay">
    <button type="button" class="rt-wxb" id="rt-wx" data-rt-wx="1" aria-label="Atualizar clima"><small>Clima…</small></button>
   </div>
   <div id="rt-landmark-photo"></div>
  </div>${fujiHtml}<div class="rt-day-shell" style="margin:0 0 12px">
  <div class="rt-day" data-city-strip="${esc(d.base)}">
   <div class="rt-day-top">
    <h2 class="rt-title">${esc(d.foco)}</h2>
    <span class="jp-anchor" aria-hidden="true">${esc(jpCity)}</span>
   </div>
   <div class="rt-meta-line">
    <span>${esc(d.base)}</span>
    <span aria-hidden="true">·</span>
    <span class="rt-risk-txt risk-t-${esc(d.risco)}">Ritmo ${esc((RISK_LBL[d.risco] || 'Leve').toLowerCase())}</span>
    <span aria-hidden="true">·</span>
    <span class="num">${yenOnly(sumDiaTotal(d))} est.</span>
    <span aria-hidden="true">·</span>
    <span class="num">~${Math.round(est[0] / 1000)}k passos</span>
    ${d.dia === 11 ? '<span aria-hidden="true">·</span><span class="rt-holiday-note">Feriado 3/11</span>' : ''}
   </div>
   ${d.koyo ? `<div class="rt-day-koyo">${svgIcon('leaf', 'ui-ico-sm')}<span>${esc(d.koyo)}</span></div>` : ''}
   ${dayRes ? `<div class="rt-res-list">${dayRes}</div>` : ''}
  </div>
 </div>
 <div class="hoje-acc-stack ed-drawer-stack" style="margin:0 0 12px">
  ${maAcc('ticket', 'var(--accent)', 'Cronograma', `${d.cron.length} etapas`, `<div class="rt-tl">${rtTimeline(d)}</div>`, false, '', 'Etapas passo a passo e refeições')}
  ${maAcc('train', '#67D8FF', 'Transporte, saída e lockers', esc(lm ? lm.name : (CITY_CODE[d.base] || 'JR')), transpBody, false, '', esc(d.plataforma || d.transporte || 'Rota e acessos'))}
  ${maAcc('info', 'var(--info-ink)', 'Horários, passes e hotel', 'Resumo', infoBody, false, '', esc(d.hotel && d.hotel !== '—' ? d.hotel : d.horarios))}
  ${maAcc('alert', 'var(--warn)', 'Decisões e Plano B', 'Cortes / chuva', decBody, false, '', 'O que manter, cortar e alternativa')}
  ${(mapsBody) ? maAcc('map', 'var(--ok)', 'Mapa interativo e Google Maps', `${(d.mapLinks || []).length} pts`, mapsBody, false, `data-rt-map-acc="${d.dia}"`, 'Abrir pins e rota encadeada') : ''}
 </div>
 <button type="button" class="ed-soft-btn" data-rt-detail="1" style="margin-bottom:4px">Ficha completa, fotos e notas do dia</button>`;
}

function renderRoteiro() {
 if (routeViewMode === 'map') {
  renderInteractiveMap();
  updateHeader('roteiro');
  return;
 }
 syncMapScreenState(false);
 if ($('rt-ed-head')) {
  $('rt-ed-head').innerHTML = `<div class="ed-head">
   <h1 class="ed-title">Seu roteiro</h1>
   <p class="ed-sub">${DIAS.length} dias pelo Japão, de 24 de outubro a 13 de novembro de 2027.</p>
  </div>`;
 }
 const countBy = c => c === 'Todos' ? DIAS.length : DIAS.filter(x => x.base === c).length;
 const chips = ['Todos', 'Tóquio', 'Quioto', 'Osaka', 'Voo'];
 const hasRotFilter = E.cityF !== 'Todos' || E.roteiroResF || Boolean(E.search.trim());
 $('city-chips').innerHTML = chips.map(c => `<button type="button" class="chip ${c === E.cityF ? 'active' : ''}" aria-pressed="${c === E.cityF}" data-city="${c}">${c === 'Todos' ? `Todos (${countBy('Todos')})` : `${c} (${countBy(c)})`}</button>`).join('')
  + `<button type="button" class="chip ${E.roteiroResF ? 'active' : ''}" aria-pressed="${E.roteiroResF}" id="chip-filter-res">Com reservas</button>`
  + (hasRotFilter ? '<button type="button" class="clear-filter-btn" id="btn-clear-rot">Limpar filtros</button>' : '');

 const resChip = $('chip-filter-res');
 if (resChip) resChip.onclick = () => { E.roteiroResF = !E.roteiroResF; renderRoteiro(); };
 const clrRot = $('btn-clear-rot');
 if (clrRot) clrRot.onclick = () => { E.cityF = 'Todos'; E.roteiroResF = false; E.search = ''; renderRoteiro(); };

 const tokens = norm(E.search).split(/\s+/).filter(Boolean);
 const list = DIAS
  .filter(d => (E.cityF === 'Todos' || d.base === E.cityF) && (!E.roteiroResF || (d.reservas && d.reservas.length > 0)))
  .map(d => ({d, score: scoreSearchMatch(d, tokens)}))
  .filter(item => item.score > 0)
  .sort((a, b) => tokens.length ? (b.score - a.score || a.d.dia - b.d.dia) : (a.d.dia - b.d.dia))
  .map(item => item.d);

 if (!list.length) {
  $('roteiro-body').innerHTML = '<div class="ed-group empty-state-box" style="padding:20px"><p>Nenhum dia encontrado para a busca ou filtro atual.</p><button type="button" class="mini-btn" id="btn-empty-rot-reset" style="margin-top:10px">Limpar busca e filtros</button></div>';
  $('btn-empty-rot-reset').onclick = () => { E.cityF = 'Todos'; E.roteiroResF = false; E.search = ''; renderRoteiro(); };
  updateHeader('roteiro');
  return;
 }

 const phaseTitle = b => b === 'Tóquio' ? 'Tóquio e bate-voltas (24/10 a 01/11)' : b === 'Quioto' ? 'Quioto e Nara (02/11 a 07/11)' : b === 'Osaka' ? 'Osaka, USJ e Hiroshima (08/11 a 12/11)' : 'Retorno KIX → Brasil (13/11)';
 const calRowHtml = (x, opts = {}) => {
  const dt = rtDate(x.dia);
  const mon = RT_MN_SHORT[dt.getMonth()];
  const dayNum = String(dt.getDate()).padStart(2, '0');
  const isAct = !!opts.isActive;
  const attr = opts.modalMode ? `data-modal-dia="${x.dia}"` : `data-rt-dia="${x.dia}"`;
  const extraSub = opts.modalMode ? ` · ${x.cron.length} paradas · ${yenOnly(sumDiaTotal(x))}` : '';
  const thumbSrc = getDayCoverUrl(x.dia, x.base);
  return `<button type="button" class="rt-cal-row${isAct ? ' is-active-day' : ''}" ${attr}>
   <span class="rt-cal-date"><span>${mon}</span><b>${dayNum}</b></span>
   <span class="rt-cal-thumb"><img src="${esc(thumbSrc)}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.remove()"></span>
   <span class="rt-cal-copy">
    <b>${esc(cleanDayTitle(x.foco))}</b>
    <small>${esc(x.base)} · Dia ${String(x.dia).padStart(2, '0')}${extraSub}${x.koyo ? ' · Koyo' : ''}</small>
   </span>
   <span class="ed-row-chev">${svgIcon('chevronRight', 'ui-ico-sm')}</span>
  </button>`;
 };

 if (routeViewMode === 'list') {
  const grouped = [];
  list.forEach(d => {
   const key = tokens.length ? 'Resultados' : d.base;
   let grp = grouped.find(g => g.key === key);
   if (!grp) { grp = {key, title: tokens.length ? 'Dias encontrados' : phaseTitle(d.base), items: []}; grouped.push(grp); }
   grp.items.push(d);
  });
  $('roteiro-body').innerHTML = `
   <div class="ed-sec-row ed-sec-row-first">
    <h2 class="ed-sec-title">Roteiro completo</h2>
    <button type="button" class="ed-sec-link" id="btn-rt-back-day">${svgIcon('chevronLeft', 'ui-ico-sm')}<span>Modo dia (${list.length}d)</span></button>
   </div>
   ${grouped.map(g => `
    <h3 class="ed-phase-title">${esc(g.title)}</h3>
    <div class="ed-group" style="margin-bottom:14px">${g.items.map(d => calRowHtml(d, {isActive: d.dia === (E.diaV || 1), modalMode: true})).join('')}</div>
   `).join('')}
   <div class="ed-group" style="margin-top:8px">
    <div class="ed-row" style="cursor:default;align-items:flex-start">
     <span class="ed-ico-tile">${svgIcon('info', 'ui-ico-sm')}</span>
     <span class="ed-row-copy"><b class="ed-row-title">Planeje com flexibilidade</b><small class="ed-row-sub">Horários, deslocamentos e valores são estimativas. Confirme perto da viagem.</small></span>
    </div>
   </div>`;
  if ($('btn-rt-back-day')) $('btn-rt-back-day').onclick = () => { routeViewMode = 'day'; renderRoteiro(); };
  updateHeader('roteiro');
  return;
 }

 const activeRotDia = list.some(x => x.dia === E.rotDia) ? E.rotDia : list[0].dia;
 E.rotDia = activeRotDia;
 const d = DIAS[activeRotDia - 1];
 const curPos = list.findIndex(x => x.dia === d.dia);
 const calItems = list.slice(curPos, curPos + 4);

 $('roteiro-body').innerHTML = `
  <div class="rt-desktop-grid">
   <div class="rt-col-main">${rtDayPanel(d)}</div>
   <aside class="rt-col-side">
    <div class="ed-sec-row ed-sec-row-first">
     <h2 class="ed-sec-title">Próximos dias</h2>
     <span class="rt-count-txt num">${list.length} dias</span>
    </div>
    <div class="ed-group">${calItems.map(x => calRowHtml(x, {isActive: x.dia === d.dia, modalMode: false})).join('')}</div>
    <button type="button" class="ed-soft-btn" id="btn-rt-full-list" style="margin-top:12px">Ver roteiro completo</button>
    <div class="ed-group" style="margin-top:12px">
     <div class="ed-row" style="cursor:default;align-items:flex-start">
      <span class="ed-ico-tile">${svgIcon('info', 'ui-ico-sm')}</span>
      <span class="ed-row-copy">
       <b class="ed-row-title">Planeje com flexibilidade</b>
       <small class="ed-row-sub">Horários, deslocamentos e valores são estimativas. Confirme perto da viagem.</small>
      </span>
     </div>
    </div>
   </aside>
  </div>`;

 if ($('btn-rt-full-list')) $('btn-rt-full-list').onclick = () => { routeViewMode = 'list'; renderRoteiro(); };
 loadWx(d, false);
 loadDayLandmarkPhoto(d.dia);
 updateHeader('roteiro');
}

function openDayModal(n) {
 const d = DIAS[n - 1];
 if (!d) return;
 const localGal = getDayLocalPhotos(d.dia);
 const galHtml = localGal.length
  ? `<div class="dm-gallery-strip">${localGal.map((p, idx) => `<button type="button" class="dm-gal-item" data-dm-gal-idx="${idx}" aria-label="Ampliar ${esc(p.label)}"><img src="${esc(p.src)}" alt="${esc(p.label)}" loading="lazy" decoding="async"><span class="dm-gal-cap">${esc(p.label)}</span></button>`).join('')}</div>`
  : '';
 $('day-modal-body').innerHTML = `
  <div class="sheet-grip" aria-hidden="true"></div>
  <div class="day-modal-meta">
   <span class="label">DIA ${d.dia} · ${formatDiaDate(d.dia)}</span>
   ${cityBadgeHTML(d.base)} ${riskBadgeHTML(d.risco)}
   ${d.koyo ? `<span class="dc-tag koyo-tag">${svgIcon('leaf', 'ui-ico-sm')} Koyo</span>` : ''}
  </div>
  <h2 id="day-modal-title" tabindex="-1" style="margin:6px 0 12px">${esc(d.foco)}</h2>
  ${galHtml}
  <button type="button" class="btn-primary" id="btn-dm-go-hoje" style="margin-bottom:12px">Abrir Dia ${d.dia} na aba Hoje</button>
  <div class="card">
   <h4 style="margin-bottom:6px">Chegar e dormir</h4>
   <div class="drow"><div class="dl">Hotel</div><div class="dv">${esc(d.hotel)}${d.hotelEnd ? ` · ${esc(d.hotelEnd)}` : ''}</div></div>
   <div class="drow"><div class="dl">Transporte</div><div class="dv">${esc(d.transporte)}</div></div>
   ${d.saidaEstacao ? `<div class="drow"><div class="dl">Saída Estação</div><div class="dv">${esc(d.saidaEstacao)}</div></div>` : ''}
   <div class="drow"><div class="dl">Horários (est.)</div><div class="dv">${esc(d.horarios)}</div></div>
   ${d.atrHorarios ? `<div class="drow"><div class="dl">Atrações</div><div class="dv">${esc(d.atrHorarios)}</div></div>` : ''}
   ${d.passes ? `<div class="drow"><div class="dl">Passes</div><div class="dv">${esc(d.passes)}</div></div>` : ''}
   ${d.pagamento ? `<div class="drow"><div class="dl">Pagamento</div><div class="dv">${esc(d.pagamento)}</div></div>` : ''}
   ${d.rotaGuia ? `<div class="drow"><div class="dl">Rota</div><div class="dv">${esc(d.rotaGuia)}</div></div>` : ''}
  </div>
  <div class="card">
   <h4 style="margin-bottom:6px">No dia</h4>
   <div class="drow"><div class="dl">Refeições</div><div class="dv">${esc(d.refeicoes)}</div></div>
   ${d.koyo ? `<div class="drow"><div class="dl">Folhagem</div><div class="dv">${esc(d.koyo)}</div></div>` : ''}
   <div class="drow"><div class="dl">Manter</div><div class="dv">${esc(d.manter)}</div></div>
   <div class="drow"><div class="dl">Cortar</div><div class="dv">${esc(d.cortar)}</div></div>
   <div class="drow"><div class="dl">Plano B</div><div class="dv">${esc(d.planoB)}</div></div>
   ${d.fusoSono ? `<div class="drow"><div class="dl">Fuso &amp; Sono</div><div class="dv">${esc(d.fusoSono)}</div></div>` : ''}
   ${d.alertaTaxFree ? `<div class="drow"><div class="dl">Tax-Free</div><div class="dv">${esc(d.alertaTaxFree)}</div></div>` : ''}
   ${d.transicaoVoo ? `<div class="drow"><div class="dl">Voo</div><div class="dv">${esc(d.transicaoVoo)}</div></div>` : ''}
   ${d.notaExcel ? `<div class="drow"><div class="dl">Nota</div><div class="dv">${esc(d.notaExcel)}</div></div>` : ''}
   <div class="drow"><div class="dl">Dicas</div><div class="dv">${dicaHTML(d.dica)}</div></div>
   ${(d.reservas && d.reservas.length) ? `<div class="drow"><div class="dl">Reservas</div><div class="dv">${d.reservas.map((r, i) => `<div><b>${esc(r.item)}</b> · ${RES_STATUS_META[getResStatus(`${d.dia}-${i}`, r)].label} (${esc(r.prazo)})</div>`).join('')}</div></div>` : ''}
   ${(d.mapLinks && d.mapLinks.length) ? `<div class="drow"><div class="dl">Google Maps</div><div class="dv maps-wrap">${d.mapLinks.map(m => `<a class="ext-link-btn maps-action" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer"><span class="maps-action-mark">${PIN_SVG}</span><span>${esc(m.nome)}</span><span class="maps-action-tail">Abrir</span></a>`).join('')}</div></div>` : ''}
  </div>
  <div class="card">
   <h4 style="margin-bottom:6px">Gastos previstos (estimativa)</h4>
   ${d.hotelYen ? `<div class="drow"><div class="dl">Hospedagem</div><div class="dv mono">${y(d.hotelYen)}</div></div>` : ''}
   ${d.food ? `<div class="drow"><div class="dl">Alimentação</div><div class="dv mono">${y(d.food)}</div></div>` : ''}
   ${d.transp ? `<div class="drow"><div class="dl">Transporte</div><div class="dv mono">${y(d.transp)}</div></div>` : ''}
   ${d.ingressos ? `<div class="drow"><div class="dl">Ingressos</div><div class="dv mono">${y(d.ingressos)}</div></div>` : ''}
   ${d.compras ? `<div class="drow"><div class="dl">Compras</div><div class="dv mono">${y(d.compras)}</div></div>` : ''}
   <div class="drow"><div class="dl">Total dia</div><div class="dv mono"><b>${y(sumDiaTotal(d))}</b> · espécie guia: ${y(d.dinheiro)}</div></div>
  </div>
  <div class="card">
   <label for="day-note-inp" class="label" style="display:block;margin-bottom:6px">Notas &amp; Códigos do Dia (salvo offline)</label>
   <textarea id="day-note-inp" class="note-textarea" placeholder="Ex: Código SmartEX, voucher parque, horário do trem...">${esc(E.dayNotes[String(d.dia)] || '')}</textarea>
  </div>
  <div class="card">
   <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
    <h4>Fotos &amp; Vouchers do Dia (Offline)</h4>
    <button type="button" class="mini-btn" id="btn-add-day-photo">+ Anexar foto</button>
   </div>
   <input type="file" id="inp-day-photo" accept="image/*" class="is-hidden">
   <div id="day-photo-grid"></div>
  </div>
  <div class="day-modal-nav">
   <button type="button" class="day-modal-step" id="btn-dm-prev" ${n <= 1 ? 'disabled' : ''} style="display:inline-flex;align-items:center;justify-content:center;gap:2px">${svgIcon('chevronLeft', 'ui-ico-sm')}${n > 1 ? '<span>D' + (n - 1) + '</span>' : ''}</button>
   <button type="button" class="day-modal-close-btn" id="btn-close-day-modal">Fechar</button>
   <button type="button" class="day-modal-step" id="btn-dm-next" ${n >= DIAS.length ? 'disabled' : ''} style="display:inline-flex;align-items:center;justify-content:center;gap:2px">${n < DIAS.length ? '<span>D' + (n + 1) + '</span>' : ''}${svgIcon('chevronRight', 'ui-ico-sm')}</button>
  </div>`;
 setModalOpen('day-modal', true);
 $('day-modal-box').scrollTop = 0;
 $('day-modal-body').querySelectorAll('[data-dm-gal-idx]').forEach(btn => {
  btn.onclick = () => {
   const p = localGal[Number(btn.dataset.dmGalIdx)];
   if (p) openLocalPhotoViewer(`D${String(d.dia).padStart(2, '0')} · ${p.label}`, p.src);
  };
 });
 $('day-note-inp').oninput = e => { E.dayNotes[String(d.dia)] = e.target.value; save(); };
 renderPhotoGridInto('day-photo-grid', `dia-${d.dia}`);
 $('btn-add-day-photo').onclick = () => $('inp-day-photo').click();
 $('inp-day-photo').onchange = async e => {
  const f = e.target.files?.[0]; if (!f) return;
  try {
   const dataUrl = await compressImageFile(f);
   await idbSavePhoto(`dia-${d.dia}`, f.name.replace(/\.[^.]+$/, '').slice(0, 36) || `Dia ${d.dia}`, dataUrl);
   renderPhotoGridInto('day-photo-grid', `dia-${d.dia}`);
   showToast('Imagem salva offline no aparelho');
  } catch (_) { showToast('Não foi possível salvar a imagem'); }
 };
 $('btn-dm-go-hoje').onclick = () => { setModalOpen('day-modal', false); setSelectedDia(d.dia, {render: false}); goTo('hoje'); };
 $('btn-close-day-modal').onclick = () => setModalOpen('day-modal', false);
 const go = k => { setSelectedDia(k, {render: false}); openDayModal(k); if (activeScreen === 'roteiro') renderRoteiro(); };
 $('btn-dm-prev').onclick = () => { if (n > 1) go(n - 1); };
 $('btn-dm-next').onclick = () => { if (n < DIAS.length) go(n + 1); };
}

// ===== RENDER GASTOS =====
function renderGastos() {
 const m = computeSmartMetrics();
 const suicaSpent = sumGastos(E.gastos.filter(g => g.met === 'suica'));
 const cartaoSpent = sumGastos(E.gastos.filter(g => g.met === 'cartao'));
 const din = m.dinGasto;
 const scope = E.gxScope === 'viagem' ? 'viagem' : 'dia';

 const dCur = DIAS[E.diaV - 1] || DIAS[0];
 const dayCap = sumDiaVar(dCur);
 const daySpent = sumGastos(E.gastos.filter(g => Number(g.dia) === E.diaV));
 const dayRem = dayCap - daySpent;
 const dayPct = dayCap > 0 ? Math.min(100, Math.round((daySpent / dayCap) * 100)) : (daySpent > 0 ? 100 : 0);

 const tripRem = ORCAMENTO - m.tot;
 const tripPct = ORCAMENTO > 0 ? Math.min(100, Number(((m.tot / ORCAMENTO) * 100).toFixed(1))) : 0;

 const isDay = scope === 'dia';
 const activeSpent = isDay ? daySpent : m.tot;
 const activeCap = isDay ? dayCap : ORCAMENTO;
 const activeRem = isDay ? dayRem : tripRem;
 const activePct = isDay ? dayPct : tripPct;
 const isOver = activeRem < 0;

 // Single unified top panel (Dia / Viagem toggle + Suica)
 $('gx-unified-hero').setAttribute('data-city-strip', dCur.base);
 $('gx-unified-hero').innerHTML = `
  <div class="gx-scope-bar">
   <div class="gx-scope-tabs" role="group" aria-label="Escopo do orçamento">
    <button type="button" class="gx-scope-btn" data-gx-scope="dia" aria-pressed="${isDay}">Dia D${E.diaV}</button>
    <button type="button" class="gx-scope-btn" data-gx-scope="viagem" aria-pressed="${!isDay}">Viagem (21d)</button>
   </div>
   <span class="gx-status-text ${isOver ? 'is-over' : 'is-ok'}">${isOver ? 'Acima do teto' : 'No ritmo'}</span>
  </div>
  <div class="gx-u-main">
   <div>
    <div class="gx-u-lbl">${isDay ? `Total registrado · D${E.diaV}` : `Total registrado · 21d`}</div>
    <div class="gx-u-val gx-u-val-primary ${isOver ? 'over' : ''}">${yenOnly(activeSpent)}</div>
    <div class="gx-u-sub">${activeSpent === 0 ? 'Nenhum gasto registrado ainda' : `≈ ${brl(activeSpent)} · ${activePct.toLocaleString('pt-BR')}% do teto`}</div>
   </div>
   <div>
    <div class="gx-u-lbl">${isOver ? 'Excedente' : 'Saldo livre'}</div>
    <div class="gx-u-val ${isOver ? 'over' : ''}">${yenOnly(Math.abs(activeRem))}</div>
    <div class="gx-u-sub">${isDay ? `Teto var.: ${yenOnly(activeCap)}` : `Plan.: ${yenOnly(ORCAMENTO)}`}</div>
   </div>
  </div>
  <div class="gx-bud-bar"><i class="${isOver ? 'over' : (activePct >= 80 ? 'warn' : '')}" style="width:${Math.min(100, activePct)}%"></i></div>
  <div class="gx-u-suica">
   <div>
    <div class="gx-u-lbl">Saldo Suica / IC</div>
    <div class="mono" style="font-weight:800;font-size:1rem">${yenOnly(E.suicaSaldo || 0)} <span style="font-weight:500;font-size:0.78rem;color:var(--text3)">(${esc(E.suicaLastNote || 'Sem recarga')})</span></div>
   </div>
   <button type="button" class="gx-suica-btn" id="btn-suica-recharge">+ Recarga</button>
  </div>`;
 $('btn-suica-recharge').onclick = openSuicaModal;
 $('gx-unified-hero').querySelectorAll('[data-gx-scope]').forEach(btn => {
  btn.onclick = () => { E.gxScope = btn.dataset.gxScope; save(); renderGastos(); };
 });

 // Simple summary (inside collapsible analytics)
 const compCls = m.comprasSaldo < 0 ? 'bad' : (m.comprasSaldo < 20000 ? 'warn' : 'good');
 const comprometidoPlan = DIAS.reduce((s, x) => s + x.hotelYen, 0);
 const livrePlan = Math.max(0, ORCAMENTO - comprometidoPlan);
 const livreGasto = sumGastos(E.gastos.filter(g => g.cat !== 'hospedagem'));
 $('gastos-resumo-simples').innerHTML = `
  <div class="gastos-simple-grid">
   <div class="gastos-simple-kpi"><div class="k">Hotéis (est.)</div><div class="v">${moneyDualHTML(comprometidoPlan)}</div></div>
   <div class="gastos-simple-kpi good"><div class="k">Saldo Livre</div><div class="v">${moneyDualHTML(Math.max(0, livrePlan - livreGasto))}</div></div>
   <div class="gastos-simple-kpi"><div class="k">Suica / Cartão / Espécie</div><div class="v mono">${yenOnly(suicaSpent)} · ${yenOnly(cartaoSpent)} · ${yenOnly(din)}</div></div>
   <div class="gastos-simple-kpi ${compCls}"><div class="k">Saldo Compras</div><div class="v">${moneyDualHTML(Math.max(0, m.comprasSaldo))}</div></div>
  </div>`;

 // Quick converter presets
 const quickPresets = [[500, 'Konbini'], [1000, 'Metrô'], [1500, 'Ramen']];
 $('gx-sc').innerHTML = quickPresets.map(([v, lbl]) => `<button type="button" data-gxv="${v}"><b>¥ ${v.toLocaleString('pt-BR')} · ${lbl}</b><span>${brl(v)}</span></button>`).join('');
 $('gx-sc').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('cjpy').value = b.dataset.gxv; $('cjpy').dispatchEvent(new Event('input')); };

 // Distributions
 const GXC = {alimentacao: '#E0443B', hospedagem: '#A68265', compras: '#F5B83D', transporte: '#6677F6', ingresso: '#34D399', outro: '#95A0AC'};
 const byCat = Object.keys(GXC).map(k => ({k, v: sumGastos(E.gastos.filter(g => g.cat === k))})).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
 $('gx-dist').innerHTML = `<div class="gx-d-top"><h3>Por Categoria</h3><span class="gx-d-tot mono">${yenOnly(m.tot)}</span></div>`
  + (byCat.length ? `<div class="gx-seg">${byCat.map(x => `<i style="flex:${x.v};background:${GXC[x.k]}"></i>`).join('')}</div><div class="gx-dgrid">${byCat.map(x => `<div class="gx-dc"><i class="gx-dot" style="background:${GXC[x.k]}"></i><div class="gx-dtx"><div class="gx-dn"><span>${esc(CAT_LABEL[x.k])}</span><b class="mono">${Math.round(x.v / m.tot * 100)}%</b></div><div class="gx-dj mono">${yenOnly(x.v)}</div></div></div>`).join('')}</div>` : '<div class="gx-seg"><i style="flex:1;background:var(--surface-3)"></i></div><p class="gx-empty">Sem gastos lançados.</p>');

 const payItems = [{lbl: 'Suica / IC', v: suicaSpent, c: '#34D399'}, {lbl: 'Cartão', v: cartaoSpent, c: '#6677F6'}, {lbl: 'Espécie', v: din, c: '#F5B83D'}];
 const payTot = suicaSpent + cartaoSpent + din;
 $('gx-pay-dist').innerHTML = `<div class="gx-d-top"><h3>Por Pagamento</h3><span class="gx-d-tot mono">${yenOnly(payTot)}</span></div>`
  + (payTot > 0 ? `<div class="gx-seg">${payItems.filter(x => x.v > 0).map(x => `<i style="flex:${x.v};background:${x.c}"></i>`).join('')}</div><div class="gx-pay-grid">${payItems.map(x => `<div class="gx-dc"><i class="gx-dot" style="background:${x.c}"></i><div class="gx-dtx"><div class="gx-dn"><span>${x.lbl}</span><b class="mono">${Math.round(x.v / payTot * 100)}%</b></div><div class="gx-dj mono">${yenOnly(x.v)}</div></div></div>`).join('')}</div>` : '<div class="gx-seg"><i style="flex:1;background:var(--surface-3)"></i></div><p class="gx-empty">Sem gastos lançados.</p>');

 // Category planning
 const catPlans = {alimentacao: DIAS.reduce((s, x) => s + x.food, 0), transporte: DIAS.reduce((s, x) => s + x.transp, 0), compras: DIAS.reduce((s, x) => s + x.compras, 0), ingresso: DIAS.reduce((s, x) => s + x.ingressos, 0), hospedagem: DIAS.reduce((s, x) => s + x.hotelYen, 0)};
 const catBarsHtml = Object.entries(catPlans).map(([catKey, planVal]) => {
  const spentVal = sumGastos(E.gastos.filter(g => g.cat === catKey));
  const p = planVal > 0 ? Math.min(100, Math.round((spentVal / planVal) * 100)) : 0;
  return `<div class="cat-prog-row"><div class="cat-prog-top"><span class="cat-prog-name">${svgIcon(CAT_ICON_NAME[catKey] || 'box', 'ui-ico-sm')}${esc(CAT_LABEL[catKey])}</span><span class="mono">${yenOnly(spentVal)} / ${yenOnly(planVal)} (${p}%)</span></div><div class="cat-prog-bar"><div class="cat-prog-fill${spentVal > planVal ? ' over' : ''}" style="width:${p}%"></div></div></div>`;
 }).join('');

 // Rebalanceamento automático de orçamento (teto diário ajustado para os dias restantes)
 const remDays = Math.max(1, 22 - E.diaV);
 const varSpentNoComp = sumGastos(E.gastos.filter(g => g.cat !== 'hospedagem' && g.cat !== 'compras'));
 const varPlanNoComp = DIAS.reduce((s, x) => s + x.food + x.transp + x.ingressos, 0);
 const varRemNoComp = varPlanNoComp - varSpentNoComp;
 const newDailyPace = Math.max(0, Math.round(varRemNoComp / remDays));

 $('gastos-smart-box').innerHTML = `
  <div class="smart-row"><div class="smart-dot ${varRemNoComp < 0 ? 'bad' : 'ok'}">${svgIcon('trend', 'ui-ico-sm')}</div><div><b>Rebalanceamento (${remDays}d restantes):</b> novo teto diário sustentável de <b class="mono">${yenOnly(newDailyPace)}/dia</b> (${brl(newDailyPace)}) para alimentação, transporte e ingressos · Compras livres: <b class="mono">${yenOnly(Math.max(0, m.comprasSaldo))}</b>.</div></div>
  <div class="smart-row"><div class="smart-dot ${m.burnRatio > 1.15 ? 'bad' : 'ok'}">${svgIcon('trend', 'ui-ico-sm')}</div><div><b>Projeção 21d:</b> ${m.tot > 0 ? `${y(m.projecao21)} (previsto até D${m.diaRef}: ${y(m.planAcum)})` : `média prevista ${y(Math.round(ORCAMENTO / 21))}/dia`}.</div></div>
  <div class="smart-row"><div class="smart-dot ${din > m.prox3Cash * 1.5 ? 'warn' : 'info'}">${svgIcon('cash', 'ui-ico-sm')}</div><div><b>Espécie:</b> usado ${y(din)} · guia próx. 3d: ~${y(m.prox3Cash)}.</div></div>
  <div class="smart-row smart-row-col"><div class="smart-sub-lbl">Previsto vs. Realizado</div><div class="cat-prog-list">${catBarsHtml}</div></div>`;

 if ($('gx-atm-body')) {
  $('gx-atm-body').innerHTML = SAQUE_ESTRATEGIA.etapas.map(et => `<div class="drow" style="flex-direction:column;gap:3px;padding:8px 0"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(et.titulo)}</b><span class="hanko-stamp muted">${esc(et.valor)}</span></div><p style="font-size:0.84rem">${esc(et.detalhe)}</p></div>`).join('');
 }

 // History filters
 const histCats = ['Todas', 'alimentacao', 'transporte', 'compras', 'ingresso', 'hospedagem', 'outro'];
 const hasHistFilter = E.histCatF !== 'Todas' || E.histMetF !== 'Todos' || E.histOnlyDay;
 const metSel = `<select class="hist-sel ${E.histMetF !== 'Todos' ? 'active' : ''}" data-hist-sel="met" aria-label="Meio de pagamento">${[['Todos', 'Todos meios'], ['suica', 'Suica / IC'], ['cartao', 'Cartão'], ['dinheiro', 'Espécie']].map(([v, l]) => `<option value="${v}"${E.histMetF === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
 const catSel = `<select class="hist-sel ${E.histCatF !== 'Todas' ? 'active' : ''}" data-hist-sel="cat" aria-label="Categoria">${histCats.map(c => `<option value="${c}"${E.histCatF === c ? ' selected' : ''}>${c === 'Todas' ? 'Todas categorias' : esc(CAT_LABEL[c])}</option>`).join('')}</select>`;
 $('hist-cat-filters').innerHTML = E.gastos.length ? `<div class="hist-filter-grid">${metSel}${catSel}<button type="button" class="hist-chip ${E.histOnlyDay ? 'active' : ''}" aria-pressed="${E.histOnlyDay}" data-hist-day="1">Só D${E.diaV}</button></div>${hasHistFilter ? '<div class="hist-clear-row"><button type="button" class="clear-filter-btn" data-hist-clear="1">Limpar filtros</button></div>' : ''}` : '';

 const filtered = E.gastos.filter(g => (E.histCatF === 'Todas' || g.cat === E.histCatF) && (E.histMetF === 'Todos' || g.met === E.histMetF) && (!E.histOnlyDay || Number(g.dia) === E.diaV));
 const gs = E.allHist ? filtered : filtered.slice(-5);
 $('btn-toggle-hist').innerHTML = (E.allHist ? 'Recentes ' : `Ver todos (${filtered.length}) `) + svgIcon('chevronRight', 'ui-ico-sm');
 $('btn-toggle-hist').classList.toggle('is-hidden', E.gastos.length === 0);
 $('hist-list').innerHTML = gs.length ? [...gs].reverse().map(g => {
  const catName = CAT_LABEL[g.cat] || g.cat;
  const metName = g.met === 'suica' ? 'Suica' : (g.met === 'cartao' ? 'Cartão' : 'Espécie');
  const tagCls = g.met === 'suica' ? 'suica' : (g.met === 'cartao' ? 'card' : 'cash');
  return `<div class="hist-item">
   <div class="hi-ico">${svgIcon(CAT_ICON_NAME[g.cat] || 'box', 'ui-ico')}</div>
   <div class="hi-body"><h5>${esc(g.desc || catName)}</h5><p><span>D${g.dia || 1}${g.hora ? ` · ${esc(g.hora)}` : ''} · ${esc(catName)}</span><i class="gx-tag ${tagCls}">${metName}</i></p></div>
   <span class="hi-valbox"><span class="hi-val">-${yenOnly(g.v)}</span><small class="mono">${brl(g.v)}</small></span>
   <div class="hi-actions">
    <button type="button" class="hi-edit" aria-label="Editar gasto" data-edit-gasto="${esc(g.id)}">${svgIcon('edit', 'ui-ico-sm')}</button>
    <button type="button" class="hi-del" aria-label="Remover gasto" data-del-gasto="${esc(g.id)}">${svgIcon('close', 'ui-ico-sm')}</button>
   </div>
  </div>`;
 }).join('') : (hasHistFilter
  ? `<div class="empty-state-box"><p>Nenhum lançamento para os filtros atuais.</p><button type="button" class="mini-btn" id="btn-empty-clear-filters" style="margin-top:8px">Limpar filtros</button></div>`
  : `<div style="text-align:left;padding:4px 2px"><b style="display:block;font-size:0.96rem;color:var(--text);margin-bottom:4px">Seus gastos aparecerão aqui</b><p style="font-size:0.86rem;color:var(--text2);line-height:1.45">Registre alimentação, transporte, compras e outros gastos durante a viagem.</p></div>`);
 if ($('btn-empty-clear-filters')) $('btn-empty-clear-filters').onclick = () => { E.histCatF = 'Todas'; E.histMetF = 'Todos'; E.histOnlyDay = false; renderGastos(); };

 updateFXLabels();
 renderGruQuotaBox();
 const gxHost = $('gx-unified-hero');
 if (gxHost) {
  let sw = $('gx-seg-box');
  if (!sw) { sw = document.createElement('div'); sw.id = 'gx-seg-box'; sw.className = 'gx-seg-wrap'; gxHost.appendChild(sw); }
  const sc = {alimentacao: '#D4A359', transporte: '#67D8FF', compras: '#A5B4FC', ingresso: '#C54B42', hospedagem: '#2FA974', outro: '#9AA5B1'};
  const byC = {}; let tot = 0;
  for (const g of E.gastos) {
   const v = Number(g.v || 0);
   if (v > 0) { const ck = g.cat || 'outro'; byC[ck] = (byC[ck] || 0) + v; tot += v; }
  }
  if (tot > 0) {
   const ents = Object.entries(byC).sort((a, b) => b[1] - a[1]);
   sw.innerHTML = '<div class="gx-seg-bar">' + ents.map(([k, v]) => '<i style="width:' + (v / tot * 100).toFixed(1) + '%;background:' + (sc[k] || '#9AA5B1') + '"></i>').join('') + '</div><div class="gx-seg-leg">' + ents.map(([k, v]) => '<span><b style="background:' + (sc[k] || '#9AA5B1') + '"></b>' + esc(CAT_LABEL[k] || k) + ' ' + Math.round(v / tot * 100) + '%</span>').join('') + '</div>';
  } else {
   sw.innerHTML = '';
  }
 }
 updateHeader('gastos');
}

function pushGasto(v, cat, desc, met, diaNum) {
 const diaRef = Math.max(1, Math.min(21, Number(diaNum) || getTargetLogastoDia()));
 const now = new Date();
 const hora = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
 const val = Math.round(v);
 const newId = String(Date.now());
 const suicaBefore = Number(E.suicaSaldo || 0);
 const item = {id: newId, v: val, cat, desc: String(desc || '').trim(), met, dia: diaRef, hora};
 E.gastos.push(item);
 if (met === 'suica' && suicaBefore > 0) {
  E.suicaSaldo = Math.max(0, suicaBefore - val);
 }
 save();
 updateNotifBadge();
 if (activeScreen === 'gastos') renderGastos();
 if (activeScreen === 'hoje') renderHoje();
 // Toast com ação de desfazer o gasto recém-lançado
 const tEl = $('toast');
 tEl.innerHTML = `<span>Registrado D${diaRef} (${yenOnly(val)})</span> <button type="button" id="btn-undo-add" class="toast-undo-btn">Desfazer</button>`;
 tEl.classList.add('show');
 clearTimeout(toastTimer);
 toastTimer = setTimeout(() => tEl.classList.remove('show'), 5000);
 $('btn-undo-add').onclick = () => {
  E.gastos = E.gastos.filter(x => x.id !== newId);
  if (met === 'suica') E.suicaSaldo = suicaBefore;
  save();
  updateNotifBadge();
  if (activeScreen === 'gastos') renderGastos();
  if (activeScreen === 'hoje') renderHoje();
  showToast('Lançamento desfeito');
 };
}

function syncQuickCategoryPills() {
 const cur = $('mgcat')?.value || 'alimentacao';
 document.querySelectorAll('[data-quick-cat]').forEach(btn => {
  btn.setAttribute('aria-pressed', String(btn.dataset.quickCat === cur));
 });
}

function openQuickGastoModal() {
 const targetDia = getTargetLogastoDia();
 $('mg-dia').innerHTML = DIAS.map(x => `<option value="${x.dia}">D${String(x.dia).padStart(2, '0')} · ${formatDiaDate(x.dia)} · ${esc(x.base)}</option>`).join('');
 $('mg-dia').value = String(targetDia);
 const d = DIAS[targetDia - 1];
 $('mg-dia-hint').textContent = d ? `Dia ${d.dia} · ${formatDiaDate(d.dia)} · ${d.base}` : 'Escolha o dia do gasto.';
 setFieldError('mgv', 'mgv-err', '');
 updateLiveBrlPreview('mgv', 'mgv-brl-preview');
 syncQuickCategoryPills();
 setModalOpen('gasto-modal', true);
}

function openSuicaModal() {
 $('suica-val').value = '3000';
 setFieldError('suica-val', 'suica-err', '');
 updateLiveBrlPreview('suica-val', 'suica-brl-preview');
 setModalOpen('suica-modal', true);
}

function openEditGastoModal(id) {
 const g = E.gastos.find(x => x.id === id);
 if (!g) return;
 $('eg-id').value = g.id;
 $('egv').value = String(g.v);
 $('egcat').value = g.cat;
 $('egdia').value = String(g.dia || 1);
 $('egdesc').value = g.desc || '';
 E.emet = ['cartao', 'suica', 'dinheiro'].includes(g.met) ? g.met : 'suica';
 const wrap = document.querySelector('.method-wrap[data-target="emet"]');
 wrap?.querySelectorAll('.mbtn').forEach(b => {
  const act = b.dataset.met === E.emet;
  b.classList.toggle('active', act);
  b.setAttribute('aria-pressed', String(act));
 });
 setFieldError('egv', 'egv-err', '');
 setFieldError('egdia', 'egdia-err', '');
 updateLiveBrlPreview('egv', 'egv-brl-preview');
 setModalOpen('edit-gasto-modal', true);
}

function saveEditGasto() {
 const id = $('eg-id').value;
 const idx = E.gastos.findIndex(x => x.id === id);
 if (idx === -1) return;
 const oldG = E.gastos[idx];
 const v = parseInt($('egv').value, 10);
 const maxVal = Math.max(ORCAMENTO, getOrcamentoTetoYen());
 if (!Number.isInteger(v) || v <= 0 || v > maxVal) {
  setFieldError('egv', 'egv-err', `Informe um valor entre ¥ 1 e ${yenOnly(maxVal)}.`);
  $('egv').focus();
  return;
 }
 const diaRaw = Number($('egdia').value);
 if (!Number.isInteger(diaRaw) || diaRaw < 1 || diaRaw > 21) {
  setFieldError('egdia', 'egdia-err', 'Selecione um dia entre D1 e D21.');
  return;
 }
 // Reconcilia saldo Suica ao alterar valor ou método
 if (oldG.met === 'suica') E.suicaSaldo = Number(E.suicaSaldo || 0) + Number(oldG.v || 0);
 if (E.emet === 'suica') E.suicaSaldo = Math.max(0, Number(E.suicaSaldo || 0) - v);

 E.gastos[idx] = {...oldG, v, cat: $('egcat').value, dia: diaRaw, desc: String($('egdesc').value || '').trim(), met: E.emet};
 save();
 setModalOpen('edit-gasto-modal', false);
 if (activeScreen === 'gastos') renderGastos();
 if (activeScreen === 'hoje') renderHoje();
 showToast('Gasto atualizado');
}

// ===== CHECKLIST =====
const CK_META = {
 'Documentos': {c: '#60A5FA', i: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>'},
 'Eletrônicos': {c: '#F5B83D', i: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'},
 'Roupas': {c: '#34D399', i: '<path d="M16 3l5 3-2 4-3-1v12H8V9l-3 1-2-4 5-3a4 4 0 0 0 8 0z"/>'},
 'Bolsas': {c: '#A5B4FC', i: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>'},
 'Saúde': {c: '#F87171', i: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>'},
 'Farmácia': {c: '#FB923C', i: '<path d="M12 21a7 7 0 0 1-5-12l4-4a5 5 0 0 1 7 7l-4 4"/><path d="m8 9 7 7"/>'},
 'Reservas': {c: '#E0443B', i: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>'}
};
const CK_ORD = Object.keys(CK_META);
const CK_SVG = (p, c) => `<svg class="ui-ico-sm" viewBox="0 0 24 24" fill="none" stroke="${c || 'currentColor'}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function getAllCK() { return [...CHECKLIST, ...(Array.isArray(E.customCk) ? E.customCk : [])]; }
function getFilteredCK() {
 const all = getAllCK();
 let list = all;
 if (E.ckCat === 'Pendentes') list = all.filter(c => !E.ck[c.item]);
 else if (E.ckCat === 'Pré-viagem') list = all.filter(c => c.cat !== 'Reservas');
 else if (E.ckCat === 'Reservas') list = all.filter(c => c.cat === 'Reservas');
 else if (E.ckCat === 'Concluídos') list = all.filter(c => !!E.ck[c.item]);
 else if (CK_META[E.ckCat]) list = all.filter(c => c.cat === E.ckCat);
 const q = norm(E.ckSearch || '').trim();
 if (q) list = list.filter(c => norm([c.item, c.cat, c.desc, c.momento].join(' ')).includes(q));
 return list;
}

function renderCK() {
 const prevOpenDet = $('ck-list')?.querySelector('details.ck-bag-group[open]');
 const prevGi = prevOpenDet ? Number(prevOpenDet.dataset.ckGi) : -1;
 const prevScroll = prevOpenDet ? prevOpenDet.scrollTop : 0;
 const curDayObj = DIAS[E.diaV - 1] || DIAS[0];
 if ($('ck-hdr')) $('ck-hdr').setAttribute('data-city-strip', curDayObj.base);
 const validCats = ['Pendentes', 'Pré-viagem', 'Reservas', 'Concluídos', 'Todos', ...CK_ORD.filter(k => k !== 'Reservas')];
 if (!validCats.includes(E.ckCat)) E.ckCat = 'Pendentes';
 const all = getAllCK();
 const tot = all.length, done = all.filter(c => E.ck[c.item]).length, pct = tot ? Math.round(done / tot * 100) : 0;
 $('ck-pct').textContent = `${pct}%`;
 $('ck-fill').style.width = `${pct}%`;
 $('ck-rest').innerHTML = `${CK_SVG('<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>', 'var(--ok)')}<b class="mono">${done}/${tot}</b> prontos · <b class="mono">${tot - done}</b> restante(s)`;

 const fil = getFilteredCK();
 const card = (c, idx) => {
  const on = !!E.ck[c.item], mt = CK_META[c.cat] || CK_META.Documentos;
  return `<div class="ck-item-shell"><button type="button" role="checkbox" aria-checked="${on}" class="ck-item" data-ck-idx="${idx}"><div class="ckx-row1"><span class="ckx-cat" style="color:${mt.c}">${CK_SVG(mt.i)}${esc(c.cat)}</span><span class="ck-status-text ${on ? 'is-done' : ''}">${on ? 'Pronto' : 'Pendente'}</span></div><div class="ckx-row2"><span class="ckx-box ${on ? 'on' : ''}">${on ? CK_SVG('<path d="m5 12 5 5 9-10"/>', '#FFFFFF') : ''}</span><div class="ckx-body"><h5 class="${on ? 'st' : ''}">${esc(c.item)}</h5><p>${esc(c.desc || `${c.qtd} · ${c.pri}`)}</p></div></div></button>${c.custom ? `<button type="button" class="ck-del-custom" data-del-ck="${esc(c.item)}">Remover</button>` : ''}</div>`;
 };

 const isOverview = ['Todos', 'Pendentes', 'Concluídos', 'Pré-viagem'].includes(E.ckCat);
 let html = '';
 if (!isOverview) {
  html += `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px"><button type="button" class="ed-ck-back" id="btn-ck-back-cats">${svgIcon('arrowLeft', 'ui-ico-sm')} Categorias</button><span class="ed-sub-count">${esc(E.ckCat)} · <span class="num">${fil.filter(c => E.ck[c.item]).length}/${fil.length}</span></span></div>`;
 }
 if (!fil.length) {
  html += `<div class="card empty-state-box"><p>Nenhum item em "${esc(E.ckCat)}".</p><button type="button" class="mini-btn" id="btn-ck-empty-reset">Mostrar todos</button></div>`;
 } else if (isOverview) {
  const ix = fil.map((c, idx) => ({c, idx})).sort((a, b) => CK_ORD.indexOf(a.c.cat) - CK_ORD.indexOf(b.c.cat));
  const isRes = x => x.c.cat === 'Reservas';
  const isMao = x => !isRes(x) && String(x.c.momento || '').includes('embarque');
  window.__ckOpenGrp = window.__ckOpenGrp || {};
  const grp = (ico, title, sub, arr, gi) => arr.length ? `<details class="ck-bag-group${prevGi === gi ? ' no-anim' : ''}" data-ck-gi="${gi}"${window.__ckOpenGrp[gi] ? ' open' : ''}><summary class="ckx-gt"><span class="ed-ico-tile">${ico}</span><span class="ed-sum-txt" style="flex:1;min-width:0"><b>${title}</b><small>${sub}</small></span><span class="ed-row-chev" style="margin-left:auto"><span class="num">${arr.filter(x => E.ck[x.c.item]).length}/${arr.length}</span>${svgIcon('chevronRight', 'ui-ico-sm')}</span></summary>${arr.map(x => card(x.c, x.idx)).join('')}</details>` : '';
  const resArr = ix.filter(isRes), maoArr = ix.filter(isMao), despArr = ix.filter(x => !isRes(x) && !isMao(x));
  const bagStackHtml = (resArr.length ? grp(svgIcon('ticket', 'ui-ico-sm'), 'Reservas e prazos', 'Ingressos, passes e confirmações', resArr, 0) : '')
   + grp(svgIcon('bag', 'ui-ico-sm'), 'Mala de bordo', 'Itens essenciais para o voo', maoArr, resArr.length ? 1 : 0)
   + grp(svgIcon('box', 'ui-ico-sm'), 'Mala despachada', 'Vestuário e objetos maiores', despArr, resArr.length ? 2 : 1);
  const bagCol = bagStackHtml ? `<div class="ck-col"><div class="ed-sec-row ed-sec-row-first"><h2 class="ed-sec-title">Por bagagem</h2></div><div class="ed-group ck-bag-stack">${bagStackHtml}</div></div>` : '';
  const catSub = {
   'Documentos': 'Passaporte, seguro e reservas',
   'Eletrônicos': 'Adaptadores, carregadores e eSIM',
   'Roupas': 'Camadas para o clima de outono',
   'Bolsas': 'Mochila diária e organizadores',
   'Saúde': 'Prescrições e cuidados básicos',
   'Farmácia': 'Remédios e primeiros socorros'
  };
  const catsHtml = CK_ORD.filter(k => k !== 'Reservas').map(cat => {
   const mt = CK_META[cat] || CK_META.Documentos;
   const catItems = all.filter(c => c.cat === cat);
   const catDone = catItems.filter(c => E.ck[c.item]).length;
   return `<button type="button" class="ed-row" data-ck-pick-cat="${esc(cat)}"><span class="ed-ico-tile">${CK_SVG(mt.i)}</span><span class="ed-row-copy"><span class="ed-row-title">${esc(cat)}</span><span class="ed-row-sub">${esc(catSub[cat] || 'Itens essenciais')}</span></span><span class="ed-row-chev"><span class="num">${catDone}/${catItems.length}</span>${svgIcon('chevronRight', 'ui-ico-sm')}</span></button>`;
  }).join('');
  html += `<div class="ck-desktop-grid">${bagCol}<div class="ck-col"><div class="ed-sec-row ed-sec-row-first"><h2 class="ed-sec-title">Categorias</h2></div><div class="ed-group">${catsHtml}</div></div></div>`;
 } else {
  html += fil.map((c, i) => card(c, i)).join('');
 }
 const quickBar = '<div class="ck-quick-bar" role="tablist" aria-label="Filtrar checklist">' + ['Todos', 'Pendentes', 'Concluídos'].map(k => '<button type="button" role="tab" aria-selected="' + (E.ckCat === k) + '" class="ck-quick-chip ' + (E.ckCat === k ? 'active' : '') + '" data-ck-quick="' + k + '">' + k + '</button>').join('') + '</div>';
 $('ck-list').innerHTML = quickBar + html + '<div class="ckx-add-wrap"><button type="button" class="add-btn" id="btn-open-add-ck">+ Adicionar item</button></div>';
 $('ck-list').querySelectorAll('[data-ck-quick]').forEach(b => { b.onclick = () => { E.ckCat = b.dataset.ckQuick; renderCK(); }; });
 $('ck-list').querySelectorAll('[data-ck-pick-cat]').forEach(b => { b.onclick = () => { E.ckCat = b.dataset.ckPickCat; renderCK(); }; });
 if ($('btn-ck-back-cats')) $('btn-ck-back-cats').onclick = () => { E.ckCat = 'Todos'; renderCK(); };
 if (prevGi >= 0) { const curOpen = $('ck-list')?.querySelector('details.ck-bag-group[open]'); if (curOpen) curOpen.scrollTop = prevScroll; }
 $('ck-list').querySelectorAll('details.ck-bag-group[data-ck-gi]').forEach(d => { d.addEventListener('toggle', () => { window.__ckOpenGrp[Number(d.dataset.ckGi)] = d.open; }); });
 $('btn-open-add-ck').onclick = () => { $('ck-new-item').value = ''; $('ck-new-desc').value = ''; $('ck-new-err').classList.add('is-hidden'); setModalOpen('add-ck-modal', true); };
 if ($('btn-ck-empty-reset')) $('btn-ck-empty-reset').onclick = () => { E.ckCat = 'Todos'; renderCK(); };
 updateHeader('checklist');
}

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

function renderGuias() {
 const validTabs = ['todos', 'sos', 'frases', 'reservas', 'transporte', 'guias'];
 const tab = validTabs.includes(E.infoTab) ? E.infoTab : 'todos';
 const autoOpenSos = tab === 'sos';
 if (E.infoTab !== 'todos') E.infoTab = 'todos';
 const show = () => true;
 const ic = n => svgIcon(n, 'ui-ico');
 const card = (i, t, d) => `<div class="inf-card"><div class="inf-ic">${ic(i)}</div><div class="inf-tx"><h5>${esc(t)}</h5><p>${esc(d)}</p></div></div>`;
 const td = (i, arr) => (arr || []).map(x => card(i, x.t, x.d));

 const CULT = [
  ['phone', 'Manner Mode nos Trens', 'Celular no silencioso. Sem ligações ou áudio sem fones nos vagões.'],
  ['train', 'Escadas Rolantes', 'Tóquio (Kanto): parado à ESQUERDA. Osaka / Quioto (Kansai): parado à DIREITA.'],
  ['shield', 'Assentos Prioritários', 'Ceda o lugar para gestantes, idosos e pessoas com deficiência.'],
  ['bag', 'Lixo: Levar ao Hotel', 'Lixeiras públicas são raras. Descarte em konbinis ou no hotel.'],
  ['alert', 'Tatuagens em Onsen', 'Cubra com adesivo ou reserve banho privativo (Kashikiri).'],
  ['cash', 'Sem Gorjeta', 'Não deixe gorjetas em restaurantes, bares ou táxis.'],
  ['alert', 'Fumo em Áreas Designadas', 'Use apenas cabines sinalizadas; fumar andando gera multa.']
 ].map(x => card(...x));

 const bagIntl = td('bag', GUIAS.regras_bagagem);
 const restNormas = [...CULT, ...td('cash', GUIAS.etiqueta), ...td('doc', GUIAS.taxfree), ...td('leaf', GUIAS.sazonalidade), ...BAGAGEM_ESTRATEGIA.map(b => card('bag', b.etapa, b.detalhe))];
 const cont = td('shield', GUIAS.contingencia);
 const frases = GUIAS.frases_jp || [];
 const vals = GUIAS.valores_moeda_jp || [];
 const gastro = GUIAS.gastronomia || [];
 const lojas = GUIAS.lembrancinhas_eletronicos || [];
 const tel = c => String(c).replace(/[^+\d]/g, '');
 const cons = (GUIAS.emergencias || []).filter(e => /^\s*\+?\d/.test(String(e.c).trim()));
 const totalSaved = DIAS.length + getAllCK().length + HOTEIS.length + frases.length + E.gastos.length;
 const row = arr => arr.map(x => `<div class="acc-row"><b>${esc(x.t)}:</b> ${esc(x.d)}</div>`).join('');

 const q = norm(E.infoSearch || '').trim();
 const autoOpen = false;
 let frasesBlock = '', emergenciaBlock = '', taxiBlock = '', tradutorBlock = '', ienesBlock = '';
 let bagagemBlock = '', etiquetaBlock = '', gastroBlock = '', lojasBlock = '', contBlock = '', alfandegaBlock = '';

 if (show('frases')) {
  const trQuickBox = `<div class="tr-quick-box" style="margin-bottom:0">
   <input type="text" class="fi" id="tr-quick-inp" placeholder="Digite em português ou japonês (PT ⇄ JP)..." aria-label="Texto para traduzir no Google Tradutor">
   <div class="tr-quick-btns">
    <button type="button" class="mini-btn" data-tr-dir="pt-ja">PT → JP</button>
    <button type="button" class="mini-btn" data-tr-dir="ja-pt">JP → PT</button>
    <button type="button" class="mini-btn" data-tr-dir="speak">Ouvir JP</button>
   </div>
   <p style="font-size:0.74rem;color:var(--text3);margin:0">Abre o Google Tradutor com o texto preenchido (online) ou pronuncia em voz alta em japonês.</p>
  </div>`;
  tradutorBlock = maAcc('phone', '#67D8FF', 'Tradutor rápido', 'Google / Voz', trQuickBox, false, '', 'Português ⇄ Japonês com leitura em voz');

  const frasesBody = frases.map((fr, i) => {
   const urg = /m[eé]dic|socorro|ajuda|alergia/i.test(fr.pt);
   return `<div class="washi-meishi">
    <div class="washi-meishi-kicker">${urg ? 'Urgência · ' : ''}${esc(fr.pt)}</div>
    <div class="washi-meishi-jp">${esc(fr.jp)}</div>
    <div class="washi-meishi-romaji">${esc(fr.romaji)}</div>
    <div class="washi-meishi-actions">
     <button type="button" class="washi-btn primary" data-show-phrase="${i}">Tela Cheia</button>
     <button type="button" class="washi-btn" data-speak-phrase="${i}">Ouvir JP</button>
     <button type="button" class="washi-btn" data-copy-phrase="${esc(fr.jp)}">Copiar JP</button>
    </div>
   </div>`;
  }).join('');
  frasesBlock = maAcc('globe', 'var(--info-ink)', 'Cartão em japonês · Frases JP<span class="noren-jp" aria-hidden="true">日本語</span>', `${frases.length} offline`, frasesBody, autoOpen, '', 'Frases essenciais com tela cheia e áudio');

  const valsBody = `<div class="inf-list">${vals.map(v => `<div class="inf-card"><div class="inf-ic">${ic('cash')}</div><div class="inf-tx"><h5>${esc(v.kanji)} · <span style="color:var(--warn)">${esc(v.romaji)}</span> (${esc(v.jp)})</h5><p><b>${esc(v.valor)}</b> · ${esc(v.uso)}</p></div></div>`).join('')}</div>`;
  ienesBlock = maAcc('cash', 'var(--warn)', 'Ienes', `${vals.length} refs`, valsBody, false, '', 'Notas, moedas e valores de referência');
 }

 if (show('sos')) {
  const consJpAddr = '〒107-8633 東京都港区北青山2-11-12';
  const sosBtnsHtml = `<div class="inf-sos-btns" style="margin-bottom:12px">
   <a href="tel:110" class="pol"><span>Polícia</span><b class="mono">110</b><small>Grátis · Acidentes</small></a>
   <a href="tel:119" class="amb"><span>Ambulância / Fogo</span><b class="mono">119</b><small>Grátis · Resgate</small></a>
  </div>`;

  const consBody = `${sosBtnsHtml}<div class="ut-consulado-card" style="margin:0">
   <div class="ut-cons-head"><b>Consulado do Brasil (Tóquio)</b><span class="ck-status-text">24h</span></div>
   <p style="margin-top:4px;font-size:0.82rem">2-11-12 Kita-Aoyama, Minato-ku, Tokyo 107-8633</p>
   <div class="jp-card-box"><div class="jp-card-txt"><strong>Táxi:</strong> ${esc(consJpAddr)}</div><button type="button" class="copy-mini-btn" data-copy-phrase="${esc(consJpAddr)}">Copiar JP</button></div>
   <a class="inf-call" href="tel:+819033457211"><div><b>Plantão Consular 24h</b><span class="mono">+81 90-3345-7211</span></div>${ic('phone')}</a>
   <a class="inf-call" href="tel:+815038162787"><div><b>JNTO Tourist Hotline (24h EN)</b><span class="mono">050-3816-2787</span></div>${ic('phone')}</a>
   ${cons.map(e => `<a class="inf-call" href="tel:${tel(e.c)}"><div><b>${esc(e.s)}</b><span class="mono">${esc(e.c)}</span></div>${ic('phone')}</a>`).join('')}
  </div>
  <div class="inf-seg" style="margin-top:10px">
   <div class="inf-seg-box"><b>Seguro viagem</b><p style="margin-top:4px">Salve apólice e telefone de emergência offline no Cofre de Vouchers.</p></div>
   <div class="inf-hosp"><b>St. Luke's International Hospital</b><p style="margin-top:4px">聖路加国際病院 (Tsukiji, Chuo-ku): pronto-socorro internacional.</p><div class="inf-hb"><a href="tel:+81335415151">${ic('phone')}+81 3-3541-5151</a><a href="https://hospital.luke.ac.jp/eng/" target="_blank" rel="noopener noreferrer">Site oficial</a><a href="https://www.google.com/maps/search/?api=1&query=St.+Luke%27s+International+Hospital+Tokyo" target="_blank" rel="noopener noreferrer">${PIN_SVG}Mapa</a></div></div>
  </div>`;
  emergenciaBlock = maAcc('alert', '#E0443B', 'Emergência', 'SOS', consBody, autoOpenSos, '', 'Polícia 110, resgate 119 e Consulado');

  const taxiBody = HOTEIS.map((ht, idx) => {
   const fullJp = `${ht.jpName}\n${ht.jpAddr}`;
   return `<div class="washi-meishi">
    <div class="washi-meishi-kicker">${esc(ht.cidade)} · ${ht.noites} noites · ${esc(ht.nome)}</div>
    <div class="washi-meishi-jp">${esc(ht.jpName)}\n${esc(ht.jpAddr)}</div>
    <div class="washi-meishi-romaji">${esc(ht.end)}</div>
    ${ht.obs ? `<p style="margin-top:8px;font-size:0.82rem;color:var(--washi-muted)"><b>Nota:</b> ${esc(ht.obs)}</p>` : ''}
    <div class="washi-meishi-actions">
     <button type="button" class="washi-btn primary" data-show-hotel-jp="${idx}">Tela Cheia</button>
     <button type="button" class="washi-btn" data-copy-phrase="${esc(fullJp)}">Copiar JP</button>
     <a class="washi-btn" href="${esc(ht.mapUrl)}" target="_blank" rel="noopener noreferrer">${PIN_SVG}Mapa</a>
    </div>
   </div>`;
  }).join('');
  taxiBlock = maAcc('hotel', 'var(--warn)', 'Táxi JP · Hotéis<span class="noren-jp" aria-hidden="true">運転手</span>', `${HOTEIS.length} hotéis`, taxiBody, autoOpen, '', 'Cartões Washi em japonês para o motorista');
  contBlock = maAcc('shield', 'var(--text2)', 'Contingência', `${cont.length} dicas`, `<div class="inf-list">${cont.join('')}</div>`, false, '', 'Planos alternativos para chuva ou atrasos');
 }

 if (show('guias')) {
  const tkHtml = TAKKYUBIN_CARDS.length ? `<div class="tk-wrap" style="margin-top:12px">${renderTakkyubinCardsHtml()}</div>` : '';
  bagagemBlock = maAcc('bag', 'var(--ok)', 'Bagagem e Takkyubin', `${bagIntl.length + TAKKYUBIN_CARDS.length} itens`, `<div class="inf-list">${bagIntl.join('')}</div>${tkHtml}`, autoOpen, '', 'Regras de voo e cartões de despacho entre hotéis');
  etiquetaBlock = maAcc('info', 'var(--info-ink)', 'Etiqueta', `${restNormas.length} itens`, `<div class="inf-list">${restNormas.join('')}<div class="reference-note"><b>Fonte oficial · Japan Customs</b><p>Reconfirme regras e pontos de atendimento antes de viajar.</p><a class="ext-link-btn" href="https://www.customs.go.jp/kaigairyoko/taxrefund.htm" target="_blank" rel="noopener noreferrer">Regras tax-free</a></div></div>`, false, '', 'Trens, onsen, lixo, tax-free e costumes');
  gastroBlock = maAcc('meal', 'var(--ok)', 'Gastronomia', `${gastro.length} locais`, gastro.map(g => `<div class="acc-row"><b>${esc(g.nome)}</b><p class="acc-item-p">${esc(g.desc)}</p><a class="ext-link-btn" style="margin-top:6px" href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">${PIN_SVG}Abrir Maps</a></div>`).join(''), false, '', 'Restaurantes, mercados e especialidades');
  lojasBlock = maAcc('bag', '#67D8FF', 'Lojas e compras', `${lojas.length} lojas`, lojas.map(le => `<div class="acc-row"><b>${esc(le.nome)}</b><p class="acc-item-p">${esc(le.desc)}</p><a class="ext-link-btn" style="margin-top:6px" href="${esc(le.url)}" target="_blank" rel="noopener noreferrer">${PIN_SVG}Abrir Maps</a></div>`).join(''), false, '', 'Eletrônicos, farmácias e presentes');
  alfandegaBlock = maAcc('doc', 'var(--text2)', 'Alfândega Brasil (GRU)', 'US$ 1.000', row(GUIAS.alfandega_brasil || []), false, '', 'Cota de isenção e regras de retorno');
 }

 const blocks = [
  frasesBlock,
  emergenciaBlock,
  taxiBlock,
  tradutorBlock,
  ienesBlock,
  bagagemBlock,
  etiquetaBlock,
  gastroBlock,
  lojasBlock,
  contBlock,
  alfandegaBlock
 ].filter(Boolean);

 const quickRows = [
  {q: 'Takkyubin', ico: 'hotel', title: 'Saída do hotel', sub: 'Check-out e envio de malas entre cidades'},
  {q: 'Suica', ico: 'card', title: 'Saque e Suica', sub: 'Recarga IC no celular e caixas 7-Bank'},
  {q: 'Shinkansen', ico: 'train', title: 'Shinkansen', sub: 'SmartEX, assentos e passes regionais'},
  {q: 'Tax-Free', ico: 'doc', title: 'Tax-Free', sub: 'Passaporte físico e compras isentas'}
 ].map(it => `<button type="button" class="ed-row" data-uteis-q="${esc(it.q)}"><span class="ed-ico-tile">${svgIcon(it.ico, 'ui-ico-sm')}</span><span class="ed-row-copy"><span class="ed-row-title">${esc(it.title)}</span><span class="ed-row-sub">${esc(it.sub)}</span></span><span class="ed-row-chev">${svgIcon('chevronRight', 'ui-ico-sm')}</span></button>`).join('');

 let h = `<div class="ed-head">
  <h1 class="ed-title">Úteis</h1>
  <p class="ed-sub">Emergências, frases em japonês, hotéis para táxi e guias práticos.</p>
 </div>
 <div class="ed-banner">
  <img src="./assets/hero-uteis.jpg" alt="Guia prático e referências para o Japão" width="1200" height="500" loading="eager">
  <span class="ed-banner-cap">Tudo à mão</span>
 </div>
 <button type="button" class="ed-search-bar" id="btn-uteis-search" aria-label="Buscar no roteiro, guias e checklists">
  ${svgIcon('search', 'ui-ico-sm')}
  <span>Busca e perguntas</span>
 </button>
 <div class="ut-desktop-grid">
  <section class="ut-block-quick">
   <div class="ed-sec-row ed-sec-row-first"><h2 class="ed-sec-title">Acesso rápido</h2></div>
   <div class="ed-group">${quickRows}</div>
  </section>
  <section class="ut-block-guides">
   <div class="ed-sec-row ed-sec-row-first"><h2 class="ed-sec-title">Para consultar</h2></div>
   <div class="hoje-acc-stack ed-drawer-stack" id="uteis-drawers-stack">${blocks.join('')}</div>
  </section>
  <section class="ut-block-settings">
   <div class="ed-sec-row ed-sec-row-first"><h2 class="ed-sec-title">Ajustes e arquivo</h2></div>
   <div class="ed-group">
    <button type="button" class="ed-row" data-open-dados="backup">
     <span class="ed-ico-tile">${svgIcon('grid', 'ui-ico-sm')}</span>
     <span class="ed-row-copy">
      <span class="ed-row-title">Dados, reservas, tema e backup</span>
      <span class="ed-row-sub"><span class="num">${totalSaved}</span> itens salvos offline · Tema ${E.theme === 'washi' ? 'Washi (claro)' : 'Sumi (escuro)'}</span>
     </span>
     <span class="ed-row-chev">${svgIcon('chevronRight', 'ui-ico-sm')}</span>
    </button>
    <button type="button" class="ed-row" data-open-dados="backup">
     <span class="ed-ico-tile">${svgIcon('box', 'ui-ico-sm')}</span>
     <span class="ed-row-copy">
      <span class="ed-row-title">Exportar ou importar viagem</span>
      <span class="ed-row-sub">${(typeof getActiveOverrideModules === 'function' && getActiveOverrideModules().length) ? `${getActiveOverrideModules().length} módulo(s) personalizado(s) · JSON` : 'Roteiro completo + estado em JSON'}</span>
     </span>
     <span class="ed-row-chev">${svgIcon('chevronRight', 'ui-ico-sm')}</span>
    </button>
   </div>
  </section>
 </div>`;

 $('info-guias').innerHTML = h;
 if (q) {
  let hits = 0;
  $('info-guias').querySelectorAll('details.hoje-extras-acc').forEach(det => {
   const ok = norm(det.textContent || '').includes(q);
   det.classList.toggle('is-hidden', !ok);
   if (ok) { det.open = true; hits++; }
  });
  if (!hits && $('uteis-drawers-stack')) {
   $('uteis-drawers-stack').innerHTML = `<div class="card empty-state-box" style="border:none;box-shadow:none"><p>Nenhum resultado para "${esc(E.infoSearch)}".</p><button type="button" class="mini-btn" id="btn-info-empty-clear">Limpar busca</button></div>`;
   $('btn-info-empty-clear').onclick = () => { E.infoSearch = ''; renderGuias(); };
  }
 }
}

// ===== DADOS MODAL & BACKUP =====
function exportCalendarICS() {
 const icsEsc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
 const pad2 = n => String(n).padStart(2, '0');
 const ymd = dt => `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}`;
 const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
 const events = [];
 const addAllDay = (uid, y, m, d, summary, desc, loc = '', alarmDays = 1) => {
  const s = new Date(Date.UTC(y, m - 1, d));
  const e = new Date(Date.UTC(y, m - 1, d + 1));
  const lines = [
   'BEGIN:VEVENT',
   `UID:${uid}@tabi-japao-2027`,
   `DTSTAMP:${nowStamp}`,
   `DTSTART;VALUE=DATE:${ymd(s)}`,
   `DTEND;VALUE=DATE:${ymd(e)}`,
   `SUMMARY:${icsEsc(summary)}`,
   `DESCRIPTION:${icsEsc(desc)}`
  ];
  if (loc) lines.push(`LOCATION:${icsEsc(loc)}`);
  if (alarmDays > 0) {
   lines.push('BEGIN:VALARM', `TRIGGER:-P${alarmDays}D`, 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(summary)}`, 'END:VALARM');
  }
  lines.push('END:VEVENT');
  events.push(lines.join('\r\n'));
 };
 const addTimedBRT = (uid, y, m, d, hh, mm, durMin, summary, desc) => {
  // BRT = UTC-3 -> UTC = BRT + 3h
  const s = new Date(Date.UTC(y, m - 1, d, hh + 3, mm, 0));
  const e = new Date(s.getTime() + durMin * 60000);
  const fmtUTC = dt => `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}T${pad2(dt.getUTCHours())}${pad2(dt.getUTCMinutes())}00Z`;
  events.push([
   'BEGIN:VEVENT',
   `UID:${uid}@tabi-japao-2027`,
   `DTSTAMP:${nowStamp}`,
   `DTSTART:${fmtUTC(s)}`,
   `DTEND:${fmtUTC(e)}`,
   `SUMMARY:${icsEsc(summary)}`,
   `DESCRIPTION:${icsEsc(desc)}`,
   'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:Amanhã: ${icsEsc(summary)}`, 'END:VALARM',
   'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', `DESCRIPTION:Em 2h: ${icsEsc(summary)}`, 'END:VALARM',
   'END:VEVENT'
  ].join('\r\n'));
 };

 // 1. Marcos pré-viagem (datas exatas para compra de voos, hotéis, ingressos e passes)
 addAllDay('pre-voos', 2026, 11, 24, '[Japão 2027] Pesquisar/Comprar Voos Multi-City (GRU→TYO / KIX→GRU)', 'Janela 330–360 dias antes. Ida Sorocaba sex 22/10/2027 à noite → chegada 24/10/2027. Volta KIX 13/11/2027.', '', 2);
 addAllDay('pre-hoteis', 2027, 2, 24, '[Japão 2027] Reservar Hotéis das 3 Bases (Tóquio, Quioto, Osaka)', 'Janela 6–9 meses antes (Cenário A): Sotetsu Fresa Inn Ginza-Sanchome (9n · ¥ 10k/noite, isento taxa < ¥ 13k), Sotetsu Fresa Inn Kyoto-Shijo Karasuma (6n · ¥ 9k/noite + taxa ¥ 2.400), Sotetsu Fresa Inn Osaka-Namba (5n · ¥ 8,5k/noite + taxa ¥ 1.000). Total Shukuhaku-zei 2027 no check-in: ¥ 3.400.', '', 2);
 addTimedBRT('pre-disney-d3', 2027, 8, 26, 2, 0, 60, '[URGENTE Japão 2027] Comprar Ingresso Tokyo Disneyland (D3 · 26/10)', 'Abre exatamente 2 meses antes às 14:00 JST (02:00 BRT). Site/app oficial Tokyo Disney Resort.');
 addTimedBRT('pre-disney-d5', 2027, 8, 28, 2, 0, 60, '[URGENTE Japão 2027] Comprar Ingresso Tokyo DisneySea (D5 · 28/10)', 'Abre exatamente 2 meses antes às 14:00 JST (02:00 BRT). Priorizar ingresso e estratégia Fantasy Springs.');
 addTimedBRT('pre-usj-d17', 2027, 9, 9, 9, 0, 60, '[URGENTE Japão 2027] Comprar USJ Studio Pass (D17 · 09/11)', 'Abre ~2 meses antes (preço dinâmico). Avaliar Express Pass opcional (terça-feira).');
 addAllDay('pre-passes', 2027, 9, 15, '[Japão 2027] Comprar Kansai-Hiroshima Area Pass + eSIM + Seguro Viagem', 'Kansai-Hiroshima Area Pass (vale D16–D20), contratar seguro viagem com apólice offline e definir eSIM.', '', 1);
 addAllDay('pre-shinkansen', 2027, 10, 12, '[Japão 2027] Comprar Shinkansen (EX Hayatoku 21) + Checar Ônibus Kawaguchiko', 'Testar cartão 3D Secure 2.0 no SmartEX 1 semana antes (início out/2027). EX Hayatoku 21 (assentos E/D lado Monte Fuji para D10). Para Bloco Clima D6–D9, reservar Highway Bus Tokyo Station Yaesu ↔ Kawaguchiko com remarcação ou 2–3 dias antes (previsão 48h).', '', 2);
 addAllDay('pre-vjw', 2027, 10, 18, '[Japão 2027] Visit Japan Web + Revisão Final Checklist & Mapas Offline', 'Preencher Visit Japan Web (opcional) e salvar QR offline; baixar mapas offline no Google Maps e japonês no Tradutor.', '', 1);
 addTimedBRT('pre-embarque', 2027, 10, 22, 20, 0, 180, '[Japão 2027] Saída Sorocaba → GRU (Embarque Internacional)', 'Chegar em GRU com 3h+ de antecedência. Conferir passaporte, cartões, power bank na bagagem de mão e remédios com receita.');

 // 2. Todos os 21 dias da viagem (24/10/2027 a 13/11/2027)
 DIAS.forEach(d => {
  const dt = rtDate(d.dia);
  const cronTxt = (d.cron || []).map(c => `${c.h} ${c.a}`).join('\n');
  const resTxt = (d.reservas || []).length ? `\n\nReservas do dia:\n${d.reservas.map(r => `- ${r.item} (${r.prazo})`).join('\n')}` : '';
  const desc = `Base: ${d.base}\nHotel: ${d.hotel}\nTransporte: ${d.transporte}\n\nCronograma (estimativa JST):\n${cronTxt}${resTxt}\n\nPlano B: ${d.planoB || '-'}`;
  addAllDay(`dia-${d.dia}`, dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), `Japão D${String(d.dia).padStart(2, '0')} · ${d.base}: ${d.foco}`, desc, d.hotel && d.hotel !== '—' ? `${d.hotel}, ${d.base}, Japan` : d.base, 0);
 });

 // 3. Lembretes operacionais em viagem + retorno
 addAllDay('op-takk-d8', 2027, 10, 31, '[Japão D8/manhã D9] Despachar mala Takkyubin (Tóquio → Quioto)', 'Entregar na recepção do Sotetsu Fresa Inn Ginza-Sanchome até a manhã do D9 (01/11, confirmando entrega em 24h). Se enviar entre D6 e D8, pedir entrega agendada (otodoke kiboubi) para 02/11/2027 (D10).', 'Sotetsu Fresa Inn Ginza-Sanchome', 1);
 addAllDay('op-takk-d15', 2027, 11, 7, '[Japão D15] Despachar mala Takkyubin (Quioto → Osaka)', 'Entregar na recepção do Sotetsu Fresa Inn Kyoto-Shijo Karasuma com destino ao Sotetsu Fresa Inn Osaka-Namba.', 'Sotetsu Fresa Inn Kyoto-Shijo Karasuma', 1);
 addAllDay('op-checkin-d20', 2027, 11, 12, '[Japão D20] Check-in Online Voo Volta + Conferir Tax-Free (Recibo Único)', 'Sem Takkyubin para KIX: mala segue no Nankai Rapi:t no D21. Fazer check-in online KIX → GRU (24h antes) e separar embalagens/recibos Tax-Free.', 'Sotetsu Fresa Inn Osaka-Namba', 1);
 addAllDay('pos-volta', 2027, 11, 14, '[Japão 2027] Chegada ao Brasil (GRU → Sorocaba)', 'Desembarque em GRU e retorno para Sorocaba.', 'Aeroporto Internacional de Guarulhos (GRU)', 0);

 const ics = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//TABi//Japao 2027//PT',
  'CALSCALE:GREGORIAN',
  'METHOD:PUBLISH',
  'X-WR-CALNAME:Japão 2027',
  ...events,
  'END:VCALENDAR'
 ].join('\r\n');

 const blob = new Blob([ics], {type: 'text/calendar;charset=utf-8'});
 const url = URL.createObjectURL(blob);
 const a = document.createElement('a');
 a.href = url;
 a.download = 'Japao_2027_Agenda_Completa.ics';
 document.body.appendChild(a);
 a.click();
 a.remove();
 setTimeout(() => URL.revokeObjectURL(url), 1000);
 showToast(`Agenda exportada (${events.length} eventos · .ics)`);
}

function exportGastosCSV() {
 const header = ['Dia', 'Data', 'Categoria', 'Metodo', 'Valor_JPY', 'Valor_BRL_Est', 'Descricao'];
 const metLbl = m => m === 'suica' ? 'Suica / IC' : (m === 'cartao' ? 'Cartão' : 'Espécie');
 const rows = E.gastos.map(g => [g.dia, formatDiaDate(g.dia), CAT_LABEL[g.cat] || g.cat, metLbl(g.met), g.v, (Number(g.v || 0) * TAXA).toFixed(2), '"' + String(g.desc || '').replace(/"/g, '""') + '"'].join(','));
 const blob = new Blob(['\uFEFF' + [header.join(','), ...rows].join('\n')], {type: 'text/csv;charset=utf-8;'});
 const url = URL.createObjectURL(blob);
 const a = document.createElement('a'); a.href = url; a.download = `Japao_2027_gastos_${new Date().toISOString().slice(0, 10)}.csv`;
 document.body.appendChild(a); a.click(); a.remove();
 setTimeout(() => URL.revokeObjectURL(url), 1000);
 showToast('Planilha CSV exportada');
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

async function buildTripPackage(selectedModules) {
 const list = (Array.isArray(selectedModules) && selectedModules.length) ? selectedModules.filter(k => TRIP_MODULE_KEYS.includes(k)) : [...TRIP_MODULE_KEYS];
 if (list.includes('guias') && !guiasLoaded) {
  await ensureGuiasLoaded();
 }
 const modules = {};
 list.forEach(k => { modules[k] = getCurrentModuleSnapshot(k); });
 return {
  format: 'tabi-japao2027-package',
  schemaVersion: TRIP.schemaVersion,
  appVersion: window['__APP_VERSION'] || 'v66',
  mode: list.length === TRIP_MODULE_KEYS.length ? 'full' : 'modular',
  exportedAt: new Date().toISOString(),
  viagem: TRIP.titulo,
  modules
 };
}

async function exportTripPackageJSON(opts = {}) {
 const sel = Array.isArray(opts.modules) && opts.modules.length ? opts.modules : [...TRIP_MODULE_KEYS];
 const pkg = await buildTripPackage(sel);
 const payload = JSON.stringify(pkg, null, 2);
 const dateStr = new Date().toISOString().slice(0, 10);
 const tag = pkg.mode === 'full' ? 'completo' : sel.join('-').slice(0, 32);
 const fname = `Japao_2027_${tag}_${dateStr}.json`;
 if (opts.share) {
  try {
   const file = new File([payload], fname, { type: 'application/json' });
   if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({ title: 'Japão 2027 · Pacote JSON', text: 'Dados da viagem Japão 2027', files: [file] });
    return;
   }
   if (navigator.share) {
    await navigator.share({ title: 'Japão 2027 · Pacote JSON', text: payload.slice(0, 3000) });
    return;
   }
  } catch (err) {
   if (err && err.name === 'AbortError') return;
  }
 }
 try {
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = fname;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(pkg.mode === 'full' ? `Viagem completa exportada (${sel.length} módulos)` : `Exportação modular concluída (${sel.length} módulo(s))`);
 } catch (_) {
  const fb = $('backup-fallback-wrap'), ta = $('backup-fallback-text');
  if (fb && ta) { ta.value = payload; fb.classList.remove('is-hidden'); ta.select(); }
  showToast('Copie o JSON exibido abaixo');
 }
}

function exportBackupJSON() {
 return exportTripPackageJSON({ modules: [...TRIP_MODULE_KEYS] });
}

function sanitizeNumFields(obj, keys) {
 const out = Object.assign({}, obj);
 keys.forEach(k => {
  if (k in out) {
   const n = Number(out[k]);
   if (Number.isFinite(n) && n >= 0) out[k] = n;
   else delete out[k];
  }
 });
 return out;
}

function getArrayItemNaturalKey(it) {
 if (!it || typeof it !== 'object') return null;
 if (it.key) return 'k:' + norm(it.key);
 if (it.id) return 'i:' + norm(it.id);
 if (it.pt) return 'pt:' + norm(it.pt);
 if (it.nome) return 'n:' + norm(it.nome);
 if (it.item) return 'it:' + norm(it.item);
 if (it.t) return 't:' + norm(it.t);
 if (it.s) return 's:' + norm(it.s);
 if (it.cidade) return 'c:' + norm(it.cidade);
 if (it.c) return 'cd:' + norm(it.c);
 return null;
}

function mergeArrayByKey(baseArr, patchArr, keyFn) {
 const out = deepClone(Array.isArray(baseArr) ? baseArr : []);
 let updated = 0, added = 0;
 (Array.isArray(patchArr) ? patchArr : []).forEach(p => {
  if (!isPlainObj(p)) return;
  const k = keyFn(p);
  const idx = k ? out.findIndex(x => keyFn(x) === k) : -1;
  if (idx >= 0) {
   out[idx] = Object.assign({}, out[idx], deepClone(p));
   updated++;
  } else {
   out.push(deepClone(p));
   added++;
  }
 });
 return { data: out, updated, added };
}

function computeMergedModule(mod, incoming, mode) {
 const cur = getCurrentModuleSnapshot(mod);
 if (mod === 'trip') {
  if (!isPlainObj(incoming)) return { data: cur, summary: 'Nenhum campo válido' };
  const base = mode === 'replace' ? deepClone(TRIP_BASE_DEFAULTS.trip) : deepClone(cur);
  const next = Object.assign({}, base);
  const changed = [];
  ['titulo', 'inicio', 'fim', 'timezone'].forEach(k => {
   if (typeof incoming[k] === 'string' && incoming[k].trim()) {
    next[k] = incoming[k].trim(); changed.push(k);
   }
  });
  if (Number.isFinite(Number(incoming.orcamentoMetaBrl)) && Number(incoming.orcamentoMetaBrl) > 0) {
   next.orcamentoMetaBrl = Number(incoming.orcamentoMetaBrl); changed.push('orcamentoMetaBrl');
  }
  return { data: next, summary: changed.length ? `${changed.length} campo(s): ${changed.join(', ')}` : 'Sem alterações válidas' };
 }
 if (mod === 'dias') {
  const arr = Array.isArray(incoming) ? incoming : (isPlainObj(incoming) && Number.isFinite(Number(incoming.dia)) ? [incoming] : []);
  if (!arr.length) return { data: cur, summary: 'Nenhum dia válido' };
  if (mode === 'replace') {
   const clean = arr.filter(d => isPlainObj(d) && Number.isInteger(Number(d.dia)) && Number(d.dia) >= 1).map(d => sanitizeNumFields(deepClone(d), ['food', 'transp', 'ingressos', 'hotelYen', 'compras', 'dinheiro']));
   clean.sort((a, b) => Number(a.dia) - Number(b.dia));
   return { data: clean, summary: `Substitui roteiro por ${clean.length} dia(s)` };
  }
  const out = deepClone(cur);
  const touched = [];
  let added = 0;
  arr.forEach(rawD => {
   if (!isPlainObj(rawD)) return;
   const dn = Number(rawD.dia);
   if (!Number.isInteger(dn) || dn < 1) return;
   const p = sanitizeNumFields(deepClone(rawD), ['food', 'transp', 'ingressos', 'hotelYen', 'compras', 'dinheiro']);
   const idx = out.findIndex(x => Number(x.dia) === dn);
   if (idx >= 0) {
    const merged = Object.assign({}, out[idx]);
    Object.keys(p).forEach(k => {
     if (k === 'cron' && Array.isArray(p.cron)) {
      const isIndexedPatch = p.cron.length > 0 && p.cron.every(ci => isPlainObj(ci) && Number.isInteger(Number(ci.index)));
      if (isIndexedPatch && Array.isArray(merged.cron)) {
       const nextCron = deepClone(merged.cron);
       p.cron.forEach(ci => {
        const ciIdx = Number(ci.index);
        if (ciIdx >= 0 && ciIdx < nextCron.length) {
         const cp = deepClone(ci); delete cp.index;
         nextCron[ciIdx] = Object.assign({}, nextCron[ciIdx], cp);
        }
       });
       merged.cron = nextCron;
      } else {
       merged.cron = p.cron;
      }
     } else {
      merged[k] = p[k];
     }
    });
    out[idx] = merged;
    touched.push(`D${dn}`);
   } else {
    out.push(Object.assign({ base: 'Tóquio', foco: `Dia ${dn}`, risco: 'baixo', hotel: '—', food: 0, transp: 0, ingressos: 0, hotelYen: 0, compras: 0, dinheiro: 0, reservas: [], cron: [] }, p, { dia: dn }));
    touched.push(`+D${dn}`);
    added++;
   }
  });
  out.sort((a, b) => Number(a.dia) - Number(b.dia));
  const previewTags = touched.slice(0, 6).join(', ') + (touched.length > 6 ? ` +${touched.length - 6}` : '');
  return { data: out, summary: touched.length ? `${touched.length - added} alterado(s)${added ? `, +${added} novo(s)` : ''} (${previewTags})` : 'Sem alterações válidas' };
 }
 if (mod === 'hoteis') {
  const basesIn = Array.isArray(incoming) ? incoming : (isPlainObj(incoming) && Array.isArray(incoming.bases) ? incoming.bases : null);
  const altIn = isPlainObj(incoming) && Array.isArray(incoming.alternativas) ? incoming.alternativas : null;
  if (mode === 'replace') {
   const next = { bases: basesIn ? deepClone(basesIn) : deepClone(cur.bases), alternativas: altIn ? deepClone(altIn) : deepClone(cur.alternativas) };
   return { data: next, summary: `${next.bases.length} base(s), ${next.alternativas.length} alternativa(s)` };
  }
  const mB = basesIn ? mergeArrayByKey(cur.bases, basesIn, x => norm(x.nome || '')) : { data: cur.bases, updated: 0, added: 0 };
  const mA = altIn ? mergeArrayByKey(cur.alternativas, altIn, x => norm(x.nome || '')) : { data: cur.alternativas, updated: 0, added: 0 };
  return { data: { bases: mB.data, alternativas: mA.data }, summary: `Bases: ${mB.updated} alt. / +${mB.added} · Alt.: ${mA.updated} alt. / +${mA.added}` };
 }
 if (mod === 'reservas') {
  if (!Array.isArray(incoming)) return { data: cur, summary: 'Formato inválido' };
  if (mode === 'replace') return { data: deepClone(incoming), summary: `Substitui por ${incoming.length} reserva(s)` };
  const m = mergeArrayByKey(cur, incoming, x => x.key ? norm(x.key) : norm(x.item || ''));
  return { data: m.data, summary: `${m.updated} alterada(s), +${m.added} nova(s)` };
 }
 if (mod === 'checklist') {
  if (!Array.isArray(incoming)) return { data: cur, summary: 'Formato inválido' };
  if (mode === 'replace') return { data: deepClone(incoming), summary: `Substitui por ${incoming.length} item(ns)` };
  const m = mergeArrayByKey(cur, incoming, x => norm(x.item || ''));
  return { data: m.data, summary: `${m.updated} alterado(s), +${m.added} novo(s)` };
 }
 if (mod === 'estrategias') {
  if (!isPlainObj(incoming)) return { data: cur, summary: 'Formato inválido' };
  const next = mode === 'replace' ? deepClone(TRIP_BASE_DEFAULTS.estrategias) : deepClone(cur);
  const parts = [];
  ['saque', 'malasBigTall', 'takkyubin', 'bagagem'].forEach(k => {
   if (k in incoming) {
    if (mode === 'merge' && isPlainObj(incoming[k]) && isPlainObj(next[k])) next[k] = Object.assign({}, next[k], deepClone(incoming[k]));
    else if (mode === 'merge' && Array.isArray(incoming[k]) && Array.isArray(next[k])) next[k] = mergeArrayByKey(next[k], incoming[k], getArrayItemNaturalKey).data;
    else next[k] = deepClone(incoming[k]);
    parts.push(k);
   }
  });
  return { data: next, summary: parts.length ? `Submódulos: ${parts.join(', ')}` : 'Sem alterações válidas' };
 }
 if (mod === 'guias') {
  if (!isPlainObj(incoming)) return { data: cur, summary: 'Formato inválido' };
  const next = mode === 'replace' ? {} : deepClone(cur);
  const cats = Object.keys(incoming);
  if (mode === 'replace') {
   Object.assign(next, deepClone(incoming));
   return { data: next, summary: `Substitui guias (${cats.length} categorias)` };
  }
  cats.forEach(cat => {
   const inc = incoming[cat];
   if (Array.isArray(inc) && Array.isArray(next[cat]) && inc.length > 0 && inc.every(isPlainObj)) {
    const hasKeys = inc.some(x => Boolean(getArrayItemNaturalKey(x)));
    if (hasKeys) next[cat] = mergeArrayByKey(next[cat], inc, getArrayItemNaturalKey).data;
    else next[cat] = deepClone(inc);
   } else {
    next[cat] = deepClone(inc);
   }
  });
  return { data: next, summary: `${cats.length} categoria(s): ${cats.slice(0, 4).join(', ')}${cats.length > 4 ? '…' : ''}` };
 }
 if (mod === 'estado') {
  if (!isPlainObj(incoming)) return { data: cur, summary: 'Formato inválido' };
  const sanitizeGasto = g => {
   if (!isPlainObj(g) || !Number.isFinite(Number(g.v)) || Number(g.v) <= 0) return null;
   return {
    id: String(g.id || (Date.now() + '-' + Math.random().toString(36).slice(2, 6))),
    v: Number(g.v),
    cat: String(g.cat || 'outro'),
    desc: String(g.desc || ''),
    met: ['cartao', 'suica', 'dinheiro'].includes(g.met) ? g.met : 'dinheiro',
    dia: Math.max(1, Math.min(Math.max(21, DIAS.length), Number(g.dia) || 1)),
    hora: typeof g.hora === 'string' ? g.hora : ''
   };
  };
  const next = mode === 'replace' ? deepClone(incoming) : deepClone(cur);
  const parts = [];
  if (Array.isArray(incoming.gastos)) {
   const cleanG = incoming.gastos.map(sanitizeGasto).filter(Boolean);
   if (mode === 'replace') {
    next.gastos = cleanG;
    parts.push(`${cleanG.length} gasto(s)`);
   } else {
    const curG = Array.isArray(next.gastos) ? next.gastos : [];
    let addG = 0, updG = 0;
    cleanG.forEach(g => {
     const idx = curG.findIndex(x => String(x.id) === String(g.id));
     if (idx >= 0) { curG[idx] = g; updG++; }
     else { curG.push(g); addG++; }
    });
    next.gastos = curG;
    parts.push(`+${addG} gasto(s)${updG ? `, ${updG} alt.` : ''}`);
   }
  }
  ['ck', 'cronCheck', 'resStatus', 'dayNotes', 'dayCovers', 'wx'].forEach(k => {
   if (isPlainObj(incoming[k])) {
    next[k] = mode === 'replace' ? deepClone(incoming[k]) : Object.assign({}, isPlainObj(next[k]) ? next[k] : {}, deepClone(incoming[k]));
    const cnt = Object.keys(incoming[k]).length;
    if (cnt) parts.push(`${k}: ${cnt}`);
   }
  });
  if (Array.isArray(incoming.customCk)) {
   if (mode === 'replace') next.customCk = deepClone(incoming.customCk);
   else next.customCk = mergeArrayByKey(next.customCk || [], incoming.customCk, x => norm(x.item || '')).data;
   parts.push(`customCk: ${incoming.customCk.length}`);
  }
  if (Array.isArray(incoming.customTracks)) {
   if (mode === 'replace') next.customTracks = deepClone(incoming.customTracks);
   else next.customTracks = mergeArrayByKey(next.customTracks || [], incoming.customTracks, x => String(x.id || '')).data;
   parts.push(`rotas: ${incoming.customTracks.length}`);
  }
  ['suicaSaldo', 'suicaLastNote', 'fxManual', 'fxUpdatedAt', 'fxUsdRate', 'theme', 'diaV', 'rotDia', 'gxScope', 'dadosTab', 'infoTab'].forEach(k => {
   if (k in incoming) next[k] = deepClone(incoming[k]);
  });
  if ('fxRate' in incoming) {
   const r = Number(incoming.fxRate);
   if (Number.isFinite(r) && r > 0 && r < 2) next.fxRate = r;
   else delete next.fxRate;
  }
  return { data: next, summary: parts.length ? parts.join(' · ') : 'Campos de estado atualizados' };
 }
 return { data: cur, summary: 'Módulo ignorado' };
}

function parseTripImportInput(raw) {
 const parsed = JSON.parse(String(raw || '').trim());
 if (!isPlainObj(parsed)) throw new Error('JSON precisa ser um objeto');
 let sourceLabel = 'Pacote modular';
 let schemaVersion = Number(parsed.schemaVersion || 0) || null;
 const modules = {};

 if (isPlainObj(parsed.modules)) {
  sourceLabel = parsed.format === 'tabi-japao2027-package' ? `Pacote Japão 2027 (${parsed.mode === 'full' ? 'completo' : 'modular'})` : 'Pacote modular';
  Object.keys(parsed.modules).forEach(k => {
   const canon = k === 'roteiro' ? 'dias' : (k === 'dados' || k === 'state' ? 'estado' : k);
   if (TRIP_MODULE_KEYS.includes(canon) && parsed.modules[k] !== undefined) modules[canon] = parsed.modules[k];
  });
 } else {
  const directKeys = ['trip', 'dias', 'roteiro', 'hoteis', 'reservas', 'checklist', 'estrategias', 'guias', 'estado'];
  let foundDirect = false;
  directKeys.forEach(k => {
   if (k in parsed) {
    foundDirect = true;
    const canon = k === 'roteiro' ? 'dias' : k;
    modules[canon] = parsed[k];
   }
  });
  if (foundDirect) {
   sourceLabel = 'Patch incremental direto';
  }
  if (parsed.dados || parsed.state) {
   sourceLabel = foundDirect ? 'Patch híbrido + estado' : 'Backup legado de estado';
   modules.estado = parsed.dados || parsed.state;
  } else if (!foundDirect && ['gastos', 'ck', 'cronCheck', 'fxRate', 'dadosTab', 'resStatus', 'customCk', 'dayNotes'].some(k => k in parsed)) {
   sourceLabel = 'Backup legado (estado puro)';
   modules.estado = parsed;
  }
 }
 if (!Object.keys(modules).length) throw new Error('Nenhum módulo reconhecido no JSON');
 return { sourceLabel, schemaVersion, exportedAt: parsed.exportedAt || parsed.exportadoEm || '', modules };
}

function renderTripImportPreviewBody() {
 if (!_pendingImportPlan) return;
 const dlg = /** @type {HTMLDialogElement|null} */ ($('trip-import-dialog'));
 if (!dlg) return;
 const modeEl = /** @type {HTMLInputElement|null} */ (dlg.querySelector('input[name="tid-mode"]:checked'));
 const mode = modeEl?.value === 'replace' ? 'replace' : 'merge';
 const keys = Object.keys(_pendingImportPlan.modules);
 const meta = $('tid-meta');
 if (meta) {
  meta.innerHTML = `<b>Origem:</b> ${esc(_pendingImportPlan.sourceLabel)}${_pendingImportPlan.schemaVersion ? ` · <b>Schema v${_pendingImportPlan.schemaVersion}</b>` : ''}${_pendingImportPlan.exportedAt ? `<br><b>Exportado em:</b> ${esc(String(_pendingImportPlan.exportedAt).slice(0, 19).replace('T', ' '))}` : ''}<br><b>Módulos detectados:</b> ${keys.length} · Estratégia atual: <b>${mode === 'merge' ? 'Mesclar incrementalmente' : 'Substituir módulos marcados'}</b>`;
 }
 const list = $('tid-mod-list');
 if (list) {
  const prevChecked = new Set([...list.querySelectorAll('input[type="checkbox"]')].filter(c => /** @type {HTMLInputElement} */ (c).checked).map(c => /** @type {HTMLInputElement} */ (c).value));
  const usePrev = list.children.length > 0;
  list.innerHTML = keys.map(k => {
   const res = computeMergedModule(k, _pendingImportPlan.modules[k], mode);
   const checked = usePrev ? prevChecked.has(k) : true;
   return `<label class="tid-mod-item"><input type="checkbox" value="${esc(k)}"${checked ? ' checked' : ''}><span class="tid-mod-copy"><b>${esc(TRIP_MODULE_META[k]?.label || k)}</b><small>${esc(res.summary)}</small></span></label>`;
  }).join('');
 }
}

async function openTripImportPreview(raw) {
 try {
  const parsed = parseTripImportInput(raw);
  if (parsed.modules.guias && !guiasLoaded) await ensureGuiasLoaded();
  _pendingImportPlan = parsed;
  const dlg = /** @type {HTMLDialogElement|null} */ ($('trip-import-dialog'));
  if (!dlg) {
   // Headless / fallback commit in merge mode
   commitTripImport(Object.keys(parsed.modules), 'merge');
   return;
  }
  const mergeRadio = /** @type {HTMLInputElement|null} */ (dlg.querySelector('input[name="tid-mode"][value="merge"]'));
  if (mergeRadio) mergeRadio.checked = true;
  if ($('tid-mod-list')) $('tid-mod-list').innerHTML = '';
  renderTripImportPreviewBody();
  if (typeof dlg.showModal === 'function') {
   if (!dlg.open) dlg.showModal();
  } else {
   dlg.setAttribute('open', '');
  }
 } catch (err) {
  showToast(err?.message ? `Erro no JSON: ${err.message}` : 'Arquivo inválido ou corrompido');
 }
}

function commitTripImport(selectedKeys, mode) {
 if (!_pendingImportPlan) return;
 const chosen = (Array.isArray(selectedKeys) ? selectedKeys : []).filter(k => k in _pendingImportPlan.modules);
 if (!chosen.length) { showToast('Marque ao menos um módulo'); return; }
 const nextOvMods = Object.assign({}, _tripOverridesState.modules || {});
 let contentChanged = false;
 let stateChanged = false;

 chosen.forEach(k => {
  const res = computeMergedModule(k, _pendingImportPlan.modules[k], mode);
  if (k === 'estado') {
   try { localStorage.setItem('j27', JSON.stringify(res.data)); } catch (_) {}
   load();
   stateChanged = true;
  } else {
   nextOvMods[k] = res.data;
   applySingleModuleToMemory(k, res.data);
   contentChanged = true;
  }
 });

 if (contentChanged) {
  persistTripOverrides({ modules: nextOvMods });
  recomputeTripMetrics();
  if (activeFullMap && !activeFullMap.isVector) {
   try { activeFullMap.remove(); activeFullMap = null; } catch (_) {}
  }
 }
 if (stateChanged) {
  applyTheme(E.theme || 'washi');
  broadcastSyncEvent('state');
 }

 _pendingImportPlan = null;
 const dlg = /** @type {HTMLDialogElement|null} */ ($('trip-import-dialog'));
 if (dlg) {
  if (typeof dlg.close === 'function' && dlg.open) dlg.close();
  else dlg.removeAttribute('open');
 }
 rerenderAllVisibleScreens();
 showToast(`Importação concluída (${chosen.length} módulo(s) · ${mode === 'merge' ? 'mesclado' : 'substituído'})`);
}

function importBackupJSON(raw) {
 return openTripImportPreview(raw);
}

// ===== GEOJSON / GPX ROUTE IMPORT =====
function parseGeoJsonOrGpx(raw, fileName = 'Rota') {
 const txt = String(raw || '').trim();
 const segments = [];
 const points = [];
 if (txt.startsWith('<')) {
  const doc = new DOMParser().parseFromString(txt, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('GPX inválido');
  doc.querySelectorAll('trkseg').forEach(seg => {
   const coords = [];
   seg.querySelectorAll('trkpt').forEach(pt => {
    const lat = Number(pt.getAttribute('lat')), lon = Number(pt.getAttribute('lon'));
    if (Number.isFinite(lat) && Number.isFinite(lon)) coords.push([lat, lon]);
   });
   if (coords.length >= 2) segments.push(coords);
  });
  const rteCoords = [];
  doc.querySelectorAll('rtept').forEach(pt => {
   const lat = Number(pt.getAttribute('lat')), lon = Number(pt.getAttribute('lon'));
   if (Number.isFinite(lat) && Number.isFinite(lon)) rteCoords.push([lat, lon]);
  });
  if (rteCoords.length >= 2) segments.push(rteCoords);
  doc.querySelectorAll('wpt').forEach(w => {
   const lat = Number(w.getAttribute('lat')), lon = Number(w.getAttribute('lon'));
   const name = w.querySelector('name')?.textContent?.trim() || 'Ponto GPX';
   if (Number.isFinite(lat) && Number.isFinite(lon)) points.push({ name, coords: [lat, lon] });
  });
 } else {
  const gj = JSON.parse(txt);
  const visitGeom = (geom, name) => {
   if (!geom || !geom.type) return;
   if (geom.type === 'LineString' && Array.isArray(geom.coordinates)) {
    const seg = geom.coordinates.filter(c => Array.isArray(c) && c.length >= 2).map(c => [Number(c[1]), Number(c[0])]).filter(c => Number.isFinite(c[0]) && Number.isFinite(c[1]));
    if (seg.length >= 2) segments.push(seg);
   } else if (geom.type === 'MultiLineString' && Array.isArray(geom.coordinates)) {
    geom.coordinates.forEach(line => {
     const seg = line.filter(c => Array.isArray(c) && c.length >= 2).map(c => [Number(c[1]), Number(c[0])]).filter(c => Number.isFinite(c[0]) && Number.isFinite(c[1]));
     if (seg.length >= 2) segments.push(seg);
    });
   } else if (geom.type === 'Point' && Array.isArray(geom.coordinates) && geom.coordinates.length >= 2) {
    const lat = Number(geom.coordinates[1]), lng = Number(geom.coordinates[0]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) points.push({ name: name || 'Ponto', coords: [lat, lng] });
   }
  };
  if (gj.type === 'FeatureCollection' && Array.isArray(gj.features)) {
   gj.features.forEach(f => visitGeom(f?.geometry, f?.properties?.name || f?.properties?.title));
  } else if (gj.type === 'Feature') {
   visitGeom(gj.geometry, gj.properties?.name || gj.properties?.title);
  } else {
   visitGeom(gj, gj.name);
  }
 }
 if (!segments.length && !points.length) throw new Error('Nenhum trajeto ou ponto encontrado');
 const palette = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];
 const idx = Array.isArray(E.customTracks) ? E.customTracks.length : 0;
 return {
  id: 'trk-' + Date.now(),
  name: String(fileName || 'Rota').replace(/\.(geojson|json|gpx)$/i, '').slice(0, 40),
  color: palette[idx % palette.length],
  segments,
  points
 };
}

function handleFactoryResetBtn(b) {
 if (!b) return;
 if (!b.classList.contains('confirming')) {
  b.classList.add('confirming');
  b.textContent = 'Toque novamente para confirmar reset total';
  b.style.background = 'var(--accent)';
  b.style.color = '#FFFFFF';
  clearTimeout(b.__rstTimer);
  b.__rstTimer = setTimeout(() => {
   if (!b.isConnected) return;
   b.classList.remove('confirming');
   b.innerHTML = svgIcon('refresh', 'ui-ico-sm') + '<span>Zerar tudo (primeiro acesso)</span>';
   b.style.background = 'var(--bad-bg)';
   b.style.color = '#FF948D';
  }, 5000);
  return;
 }
 clearTimeout(b.__rstTimer);
 try { localStorage.removeItem('j27'); localStorage.removeItem('j27.recovery'); } catch (_) {}
 idbClearAllPhotos();
 const d0 = getDia();
 Object.assign(E, {
  gastos: [], suicaSaldo: 0, suicaLastNote: '', ck: {}, customCk: [], customTracks: [], cronCheck: {},
  resStatus: {}, dayNotes: {}, wx: {}, dadosTab: 'reservas', infoTab: 'todos',
  diaV: d0, rotDia: d0, fxManual: false, fxUpdatedAt: '', fxRate: 0.037,
  cityF: 'Todos', showDetail: false, roteiroResF: false, search: '', infoSearch: '', ckSearch: '',
  gxScope: 'dia', histCatF: 'Todas', histMetF: 'Todos', histOnlyDay: false, allHist: false,
  ckCat: 'Pendentes', met: 'suica', mmet: 'suica', emet: 'suica'
 });
 TAXA = 0.037; TAXA_UPDATED = ''; TAXA_SOURCE = 'referência';
 showCompletedSteps = false; routeViewMode = 'day'; mapFilterDia = 'all'; mapHighlightDia = null; mapBaseFilter = 'Todas'; mapBaseUserPicked = false; mapSnapState = 'half'; mapSelectedStop = null; syncMapScreenState(false);

 broadcastSyncEvent('state');
 setModalOpen('dados-modal', false);
 updateNotifBadge();
 goTo('hoje', true);
 fetchAutoFX(false);
 showToast('App zerado (como primeiro acesso)');
}

function renderDados() {
 const tab = E.dadosTab || 'reservas';
 const tabs = [
  ['reservas', 'Reservas', 'ticket', '#D99B38'],
  ['orcamento', 'Orçamento & Voos', 'cash', '#34D399'],
  ['hoteis', 'Hotéis & Bagagem', 'hotel', '#5C73D6'],
  ['emerg', 'Emergência', 'alert', '#F87171'],
  ['backup', 'Backup & CSV', 'box', '#67D8FF']
 ];
 const nav = `<div class="dados-tabs" role="tablist" aria-label="Seções de Dados da Viagem">${tabs.map(([id, lbl, ico, col]) => `<button type="button" role="tab" aria-selected="${tab === id}" tabindex="${tab === id ? '0' : '-1'}" class="dados-tab" style="--dt-c:${col}" data-dados-tab="${id}"><span class="dados-tab-ico">${svgIcon(ico, 'ui-ico-sm')}</span><span>${lbl}</span></button>`).join('')}<button type="button" class="dados-tab dados-tab-ics" id="btn-export-ics-top" title="Exportar viagem e prazos para a Agenda (.ics)"><span class="dados-tab-ico">${svgIcon('calendar', 'ui-ico-sm')}</span><span>Agenda (.ics)</span></button></div>`;
 let body = '';
 if (tab === 'reservas') {
  const m = computeSmartMetrics();
  const resTot = m.reservasOrdenadas.length, resDone = m.reservasOrdenadas.filter(r => r.concluida).length;
  const resPct = resTot ? Math.round((resDone / resTot) * 100) : 0;
  const renderResCard = r => `<div class="card${r.concluida ? ' card-done' : ''}"><div class="res-card-head"><h4>${r.dia > 0 ? `D${r.dia} · ` : ''}${esc(r.item)}</h4><button type="button" class="res-status-btn ${r.status}" data-toggle-res="${esc(r.key)}" title="Toque para alternar status">${RES_STATUS_META[r.status].label}</button></div><p>${esc(r.canal)} · Prazo: ${esc(r.prazo)}</p>${r.url ? `<a class="ext-link-btn" style="margin-top:8px" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Acessar ${esc(r.canal)}</a>` : ''}</div>`;
  const isInTrip = r => /takkyubin|check-in online|hakone freepass/i.test(r.item);
  const preTrip = m.reservasOrdenadas.filter(r => !isInTrip(r));
  const inTrip = m.reservasOrdenadas.filter(isInTrip);
  const vaultBody = `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
   <p style="font-size:0.82rem">Salve prints do Visit Japan Web, Disney, USJ, SmartEX e recibos Tax-Free offline.</p>
   <button type="button" class="mini-btn" id="btn-add-vault-photo">+ Anexar imagem</button>
  </div><input type="file" id="inp-vault-photo" accept="image/*" class="is-hidden"><div id="vault-photo-grid"></div>`;
  const janelaBody = `<div class="drow"><div class="dl">Voos multi-city</div><div class="dv">330–360 dias antes</div></div>
   <div class="drow"><div class="dl">Hotéis (3 bases)</div><div class="dv">6–9 meses antes</div></div>
   <div class="drow"><div class="dl">Disney &amp; USJ</div><div class="dv">2 meses antes (Disney 26 e 28/08/2027 às 02:00 BRT; USJ ~09/09/2027)</div></div>
   <div class="drow"><div class="dl">Shinkansen (EX Hayatoku 21)</div><div class="dv">21+ dias antes</div></div>`;
  const linksBody = (GUIAS.links || []).map(lk => `<div class="card"><h4>${esc(lk.nome)}</h4><p style="margin-top:4px">${esc(lk.desc)}</p><a class="ext-link-btn" style="margin-top:8px" href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer">Abrir site oficial</a></div>`).join('');

  body = `<div class="ed-group dm-prog-card">
    <div class="dm-prog-head">
     <div class="res-prog-top">
      <div><h4 class="dm-prog-title">Progresso de reservas</h4><span class="dm-prog-frac mono">${resDone}/${resTot} concluídas</span></div>
      <span class="dm-prog-pct mono">${resPct}%</span>
     </div>
     <div class="ck-prog-wrap"><div class="ck-prog-fill" style="width:${resPct}%"></div></div>
    </div>
    <div class="dm-res-legend">
     <div class="dm-leg-it"><i class="dm-leg-dot ok" aria-hidden="true"></i><span><b>Confirmado:</b> emitido/salvo</span></div>
     <div class="dm-leg-it"><i class="dm-leg-dot pend" aria-hidden="true"></i><span><b>A reservar:</b> pendente no prazo</span></div>
     <div class="dm-leg-it"><i class="dm-leg-dot warn" aria-hidden="true"></i><span><b>A validar:</b> clima/janela/regra</span></div>
     <div class="dm-leg-it"><i class="dm-leg-dot muted" aria-hidden="true"></i><span><b>Não aplicável:</b> dispensado</span></div>
    </div>
   </div>
   <div class="hoje-acc-stack ed-drawer-stack">
    ${maAcc('ticket', 'var(--accent)', 'Ação Antecipada', `${preTrip.filter(x => !x.concluida).length} em aberto`, preTrip.map(renderResCard).join(''), false, '', 'Voos, hotéis, parques e passes')}
    ${maAcc('train', '#67D8FF', 'Durante a Viagem', `${inTrip.filter(x => !x.concluida).length} em aberto`, inTrip.map(renderResCard).join(''), false, '', 'Takkyubin, check-in e passes locais')}
    ${maAcc('doc', 'var(--ok)', 'Cofre de Vouchers &amp; QR Codes', 'Offline', vaultBody, false, '', 'Prints salvos offline no aparelho')}
    ${maAcc('alert', 'var(--warn)', 'Janela Geral Pré-Viagem', 'Prazos', janelaBody, false, '', 'Datas-chave para reservar sem erro')}
    ${maAcc('externalLink', 'var(--info-ink)', 'Links Oficiais', `${(GUIAS.links || []).length} sites`, linksBody, false, '', 'Parques, trens, vistos e compras')}
   </div>`;
 } else if (tab === 'orcamento') {
  const sums = DIAS.reduce((a, x) => { a.hotel += Number(x.hotelYen || 0); a.food += Number(x.food || 0); a.transp += Number(x.transp || 0); a.ing += Number(x.ingressos || 0); a.comp += Number(x.compras || 0); return a; }, {hotel: 0, food: 0, transp: 0, ing: 0, comp: 0});
  const sumDias = sums.hotel + sums.food + sums.transp + sums.ing + sums.comp;
  const tetoYen = getOrcamentoTetoYen();
  const saldoTetoYen = tetoYen - sumDias;
  const saldoTetoBrl = ORCAMENTO_META_BRL - (sumDias * TAXA);
  const saldoSign = saldoTetoBrl >= 0 ? '+' : '-';
  const saldoColor = saldoTetoBrl >= 0 ? 'var(--ok)' : 'var(--bad)';
  const saldoFmtBrl = `${saldoSign}R$\u202F${Math.abs(saldoTetoBrl).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  const alocBody = `<div class="drow"><div class="dl">Hospedagem (Cenário A)</div><div class="dv">${moneyDualHTML(sums.hotel)}</div></div>
   <div class="drow"><div class="dl">Alimentação</div><div class="dv">${moneyDualHTML(sums.food)}</div></div>
   <div class="drow"><div class="dl">Transporte</div><div class="dv">${moneyDualHTML(sums.transp)}</div></div>
   <div class="drow"><div class="dl">Ingressos</div><div class="dv">${moneyDualHTML(sums.ing)}</div></div>
   <div class="drow"><div class="dl">Compras</div><div class="dv">${moneyDualHTML(sums.comp)}</div></div>
   <div class="drow"><div class="dl"><b>Total Planejado (Terrestre)</b></div><div class="dv"><b>${moneyDualHTML(sumDias)}</b></div></div>
   <div class="drow"><div class="dl">Teto Terrestre (R$ ${ORCAMENTO_META_BRL.toLocaleString('pt-BR')})</div><div class="dv"><span class="money-brl-primary">R$\u202F${ORCAMENTO_META_BRL.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span> <span class="money-yen-secondary">(${yenOnly(tetoYen)})</span></div></div>
   <div class="drow"><div class="dl">Saldo vs. Teto</div><div class="dv"><span class="money-brl-primary" style="color:${saldoColor}">${saldoFmtBrl}</span> <span class="money-yen-secondary">(${saldoTetoYen >= 0 ? '+' : '-'}${yenOnly(Math.abs(saldoTetoYen))})</span></div></div>
   <div class="drow"><div class="dl">Taxas Check-in 2027 (Shukuhaku-zei)</div><div class="dv">${moneyDualHTML(3400)}</div></div>`;
  const atenBody = `<p style="font-size:0.86rem"><b>Hospedagem Cenário A (quarto duplo ÷ 2):</b> Tóquio ¥ 10.000/n (9n = ¥ 90k), Quioto ¥ 9.000/n (6n = ¥ 54k) e Osaka ¥ 8.500/n (5n = ¥ 42,5k).</p>
   <p style="margin-top:8px;font-size:0.86rem"><b>Taxas de hospedagem 2027 (Shukuhaku-zei, pagas no check-in/pessoa/noite):</b> Tóquio (desde 01/04/2027): isento &lt; ¥ 13.000 (3% ≥ ¥ 13k → Cenário A = ¥ 0) · Quioto (sem isenção): ¥ 400/noite na faixa ¥ 6k–19.999 (6n = ¥ 2.400) · Osaka: ¥ 200/noite na faixa ¥ 5k–14.999 (5n = ¥ 1.000). Total extra no check-in: <b>¥ 3.400</b> (~${brl(3400)}).</p>
   <p style="margin-top:8px;font-size:0.86rem"><b>Bagagem &amp; extras:</b> os 2 Takkyubin (~¥ 2.500 cada) estão no transporte dos Dias 8 e 15 (no D21 a mala segue direto no Nankai Rapi:t até KIX). Guia de espécie total ajustado para <b>${yenOnly(SAQUE_ESTRATEGIA.totalGuiaYen)}</b>.</p>`;
  const atmBody = (SAQUE_ESTRATEGIA.etapas || []).map(et => `<div class="drow" style="flex-direction:column;gap:3px;padding:8px 0"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(et.titulo)}</b><span class="hanko-stamp muted">${esc(et.valor)}</span></div><p style="font-size:0.84rem">${esc(et.detalhe)}</p></div>`).join('');
  const voosBody = `<div class="drow"><div class="dl">Ida</div><div class="dv">Saída de Sorocaba sex 22/10/2027 à noite → GRU → Japão 24/10/2027 (Dia 1).</div></div>
   <div class="drow"><div class="dl">Estadia</div><div class="dv">21 dias (24/10 a 13/11/2027), entrando por Tóquio e saindo por KIX.</div></div>
   <div class="drow"><div class="dl">Volta</div><div class="dv">Embarque KIX 13/11/2027 → chegada Brasil 14/11/2027.</div></div>`;
  body = `<div class="hoje-acc-stack ed-drawer-stack">
   ${maAcc('cash', 'var(--ok)', 'Alocação Terrestre', 'hotel ÷ 2', alocBody, false, '', `Plan. ${yenOnly(sumDias)} · Teto R$ ${ORCAMENTO_META_BRL.toLocaleString('pt-BR')}`)}
   ${maAcc('bolt', 'var(--warn)', 'Saque (ATM) &amp; Zeragem Suica', 'ATM', atmBody, false, '', 'Estratégia com menos taxas')}
   ${maAcc('train', '#67D8FF', 'Logística Ida e Volta', 'Voos', voosBody, false, '', 'Sorocaba ↔ Japão (22/10–14/11)')}
   ${maAcc('alert', 'var(--accent)', 'Pontos de Atenção', 'Taxas', atenBody, false, '', 'Taxas 2027 (Shukuhaku-zei) e extras')}
  </div>`;
 } else if (tab === 'hoteis') {
  const bagsBody = `<div class="drow"><div class="dl">Ida (BR → JP)</div><div class="dv">${esc(MALAS_BIG_TALL.setupIda)}</div></div>
   <div class="drow"><div class="dl">Volta (JP → BR)</div><div class="dv">${esc(MALAS_BIG_TALL.setupVolta)}</div></div>
   <div class="res-group-title" style="margin-top:10px">Valores de Malas &amp; Despachos</div>
   ${(MALAS_BIG_TALL.custos || []).map(c => `<div class="drow"><div class="dl">${esc(c.item)}</div><div class="dv mono">${esc(c.valor)}</div></div>`).join('')}
   <div class="res-group-title" style="margin-top:10px">Guia Big &amp; Tall (3L–5L / Tênis 29–30 cm)</div>
   ${(MALAS_BIG_TALL.lojasBigTall || []).map(l => `<div class="drow" style="flex-direction:column;gap:2px;padding:7px 0"><b>${esc(l.local)}</b><p style="font-size:0.84rem">${esc(l.dica)}</p></div>`).join('')}`;

  const baseHotelsBody = HOTEIS.map(h => `<div class="card hotel-city-card" data-city-strip="${esc(h.cidade)}">
   <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:4px"><h4>${esc(h.nome)}</h4><span class="jp-anchor" aria-hidden="true">${esc(CITY_JP[h.cidade] || '')} · ${esc(h.cidade)}</span></div>
   <p>${esc(h.cidade)} · ${h.noites} noites · ${esc(h.end)}</p>
   <div class="jp-card-box"><div class="jp-card-txt"><b>${esc(h.jpName)}</b><br>${esc(h.jpAddr)}</div><button type="button" class="copy-mini-btn" data-copy-jp="${esc(h.jpName + ' ' + h.jpAddr)}">Copiar JP</button></div>
   <p style="margin-top:8px;font-size:0.84rem">${esc(h.obs)}</p>
   <a class="ext-link-btn maps-action" style="margin-top:8px" href="${esc(h.mapUrl)}" target="_blank" rel="noopener noreferrer"><span class="maps-action-mark">${PIN_SVG}</span><span>Ver localização</span><span class="maps-action-tail">Google Maps</span></a>
  </div>`).join('');

  const altHotelsBody = HOTEIS_ALT.map(ah => `<div class="card">
   <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap"><h4>${esc(ah.nome)}</h4><span class="hanko-stamp muted">${esc(ah.cidade)}</span></div>
   <p class="mono" style="margin-top:4px;font-size:0.82rem;color:var(--ok)">${esc(ah.faixa)}</p>
   <p style="margin-top:4px;font-size:0.84rem">${esc(ah.logistica)}</p>
   <a class="ext-link-btn" style="margin-top:8px" href="${esc(ah.mapUrl)}" target="_blank" rel="noopener noreferrer">${PIN_SVG}Ver no Google Maps</a>
  </div>`).join('');

  const takkyubinBody = BAGAGEM_ESTRATEGIA.map(b => `<div class="card"><h4>${esc(b.etapa)}</h4><p style="margin-top:4px">${esc(b.detalhe)}</p></div>`).join('');

  body = `<div class="hoje-acc-stack ed-drawer-stack">
   ${maAcc('hotel', 'var(--info-ink)', 'Hotéis Base Selecionados', `${HOTEIS.length} bases · 20n`, baseHotelsBody, false, '', 'Tóquio, Quioto e Osaka')}
   ${maAcc('cash', 'var(--ok)', 'Alternativas Econômicas', `${HOTEIS_ALT.length} opções`, altHotelsBody, false, '', 'Akasaka, Ginza, Quioto e Osaka')}
   ${maAcc('bag', 'var(--ok)', 'Cartões Takkyubin Washi', `${TAKKYUBIN_CARDS.length} envios`, renderTakkyubinCardsHtml(), false, '', 'Envio de malas nos dias D8 e D15')}
   ${maAcc('bag', 'var(--warn)', 'Planejador de Malas &amp; Big &amp; Tall', 'Ida / Volta', bagsBody, false, '', 'Setup ida/volta e lojas 3L–5L')}
   ${maAcc('train', '#67D8FF', 'Estratégia de Bagagem', `${BAGAGEM_ESTRATEGIA.length} etapas`, takkyubinBody, false, '', 'Resumo passo a passo por fase')}
  </div>`;
 } else if (tab === 'emerg') {
  const telOf = t => String(t).replace(/[^+\d]/g, '');
  body = (GUIAS.emergencias || []).map(e => {
   const c = String(e.c);
   const isEmerg = /^\s*\d{3}\b/.test(c);
   const calls = isEmerg ? (c.match(/(\d{3})\s*\(([^)]+)\)/g) || []).map(x => { const m = x.match(/(\d{3})/); return `<a class="call-btn" href="tel:${m[1]}">Ligar ${m[1]}</a>`; }).join('') : `<a class="call-btn" href="tel:${telOf(c)}">Ligar</a>`;
   return `<div class="card emerg-card"><div><h4>${esc(e.s)}</h4><div class="emerg-num">${esc(c)}</div></div><div class="emerg-calls">${calls}</div></div>`;
  }).join('');
 } else {
  const activeOvMods = getActiveOverrideModules();
  const trackCount = Array.isArray(E.customTracks) ? E.customTracks.length : 0;
  body = `<div class="card">
   <div class="backup-btn-inline-row">
    <h4>Exportar ou importar viagem</h4>
    <button type="button" class="mini-btn" popovertarget="patch-help-pop">Exemplo JSON</button>
   </div>
   <div id="patch-help-pop" popover="auto" class="patch-help-popover">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
     <b>Patch incremental (exemplo mínimo)</b>
     <button type="button" class="mini-btn" popovertarget="patch-help-pop" popovertargetaction="hide">Fechar</button>
    </div>
    <p style="margin-top:6px;font-size:0.82rem;color:var(--text2)">Edite apenas 1 dia ou módulo — o restante permanece intacto:</p>
    <pre>{
  "dias": [{ "dia": 4, "foco": "Novo título D4", "food": 6000 }],
  "estado": { "gastos": [{ "id": "g1", "dia": 4, "v": 1500, "cat": "alimentacao", "met": "suica", "desc": "Ramen" }] }
}</pre>
   </div>
   <p style="margin-top:6px">Pacote modular versionado (schema v${TRIP.schemaVersion}): roteiro (${DIAS.length}d), hotéis, reservas, checklist, guias, estratégias e todo seu estado.</p>
   <div class="backup-grid">
    <button type="button" class="backup-btn primary" id="btn-export-json" style="grid-column:1/-1">Exportar viagem completa (JSON)</button>
    <button type="button" class="backup-btn" id="btn-import-json">Importar JSON (arquivo)</button>
    <button type="button" class="backup-btn" id="btn-share-json">Compartilhar JSON</button>
    <button type="button" class="backup-btn" id="btn-toggle-paste-json">Colar / editar JSON</button>
    <button type="button" class="backup-btn" id="btn-export-csv">Exportar Gastos CSV</button>
    <button type="button" class="backup-btn" id="btn-print-pdf" style="grid-column:1/-1">Imprimir / PDF</button>
   </div>
   <div id="patch-paste-box" class="patch-paste-box is-hidden">
    <textarea id="txt-paste-json" placeholder='Cole um JSON completo, módulo ou patch parcial (ex: {"dias":[{"dia":4,"foco":"..."}]})'></textarea>
    <button type="button" class="backup-btn primary" id="btn-analyze-paste-json">Analisar &amp; Importar</button>
   </div>
   <details class="mod-exp-details" id="mod-exp-details">
    <summary><span>Exportação seletiva por módulo</span><span class="sub-tag">8 módulos</span></summary>
    <div class="mod-chip-grid" id="mod-exp-grid">
     ${TRIP_MODULE_KEYS.map(k => `<label class="mod-chip-lbl"><input type="checkbox" value="${k}" checked><span>${esc(k === 'estrategias' ? 'Estratégias' : k === 'checklist' ? 'Checklist' : k === 'reservas' ? 'Reservas' : k === 'hoteis' ? 'Hotéis' : k === 'guias' ? 'Guias' : k === 'estado' ? 'Estado' : k === 'dias' ? 'Roteiro' : 'Viagem')}</span></label>`).join('')}
    </div>
    <button type="button" class="backup-btn" id="btn-export-modular-json" style="width:100%;margin-top:8px">Exportar módulos marcados</button>
   </details>
   ${activeOvMods.length ? `<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)">
    <div style="font-size:0.82rem;color:var(--text2)"><b>Módulos personalizados ativos:</b></div>
    <div class="mod-override-chips">${activeOvMods.map(k => `<span class="mod-override-tag">${esc(TRIP_MODULE_META[k]?.label || k)}</span>`).join('')}</div>
    <button type="button" class="backup-btn" id="btn-reset-trip-overrides" style="width:100%;margin-top:8px">Restaurar roteiro original (mantém gastos/checks)</button>
   </div>` : ''}
   <input type="file" id="inp-import-json" accept=".json,application/json" class="is-hidden">
   <div id="backup-fallback-wrap" class="is-hidden"><textarea id="backup-fallback-text" class="backup-fallback" readonly></textarea></div>
  </div>
  <div class="card" style="margin-top:12px" id="offline-vault-card">
   <h4>Blindagem Offline, Mapa &amp; Campo</h4>
   <p id="offline-storage-meta" style="margin-top:4px;font-size:0.84rem">Consultando cota de armazenamento local…</p>
   <div class="backup-grid" style="margin-top:10px">
    <button type="button" class="backup-btn primary" id="btn-download-all-media">Baixar mídia offline</button>
    <button type="button" class="backup-btn" id="btn-toggle-sun-contrast">Modo Sol Forte</button>
    <button type="button" class="backup-btn" id="btn-import-track">Importar rota GeoJSON/GPX</button>
    <button type="button" class="backup-btn" id="btn-clear-tracks"${trackCount ? '' : ' disabled'}>Limpar rotas (${trackCount})</button>
   </div>
   <input type="file" id="inp-import-track" accept=".geojson,.json,.gpx,application/geo+json,application/gpx+xml" class="is-hidden">
  </div>
  <div class="card" style="margin-top:12px;border-color:var(--bad-border)">
   <h4 style="color:var(--bad)">Restaurar como primeiro acesso</h4>
   <p style="margin-top:4px;font-size:0.84rem">Remove todos os checks do cronograma, checklist, gastos, saldo Suica, status de reservas, notas e câmbio manual. O roteiro base de ${DIAS.length} dias permanece intacto.</p>
   <button type="button" class="backup-btn" id="btn-factory-reset" style="margin-top:10px;width:100%;border-color:var(--bad-border);background:var(--bad-bg);color:#FF948D">${svgIcon('refresh', 'ui-ico-sm')}<span>Zerar tudo (primeiro acesso)</span></button>
  </div>`;
 }
 $('dm-body').innerHTML = nav + body;
 if ($('btn-export-json')) $('btn-export-json').onclick = () => exportTripPackageJSON({ modules: [...TRIP_MODULE_KEYS] });
 if ($('btn-export-modular-json')) $('btn-export-modular-json').onclick = () => {
  const checked = [...document.querySelectorAll('#mod-exp-grid input[type="checkbox"]:checked')].map(el => /** @type {HTMLInputElement} */ (el).value);
  if (!checked.length) { showToast('Selecione ao menos um módulo'); return; }
  exportTripPackageJSON({ modules: checked });
 };
 if ($('btn-toggle-paste-json')) $('btn-toggle-paste-json').onclick = () => {
  $('patch-paste-box')?.classList.toggle('is-hidden');
  $('txt-paste-json')?.focus();
 };
 if ($('btn-analyze-paste-json')) $('btn-analyze-paste-json').onclick = () => {
  const val = /** @type {HTMLTextAreaElement|null} */ ($('txt-paste-json'))?.value || '';
  if (!val.trim()) { showToast('Cole um JSON antes de analisar'); return; }
  openTripImportPreview(val);
 };
 if ($('btn-reset-trip-overrides')) $('btn-reset-trip-overrides').onclick = () => {
  if (confirm('Restaurar roteiro, hotéis, checklist e guias para o padrão original? Seus gastos e checks pessoais serão mantidos.')) {
   resetTripOverrides('all');
  }
 };
 if ($('btn-export-csv')) $('btn-export-csv').onclick = exportGastosCSV;
 if ($('btn-export-ics-top')) $('btn-export-ics-top').onclick = () => {
  if (confirm('Deseja baixar a agenda completa da viagem (.ics) para o seu calendário?')) exportCalendarICS();
 };
 if ($('vault-photo-grid')) {
  renderPhotoGridInto('vault-photo-grid', 'vouchers');
  $('btn-add-vault-photo').onclick = () => $('inp-vault-photo').click();
  $('inp-vault-photo').onchange = async e => {
   const f = e.target.files?.[0]; if (!f) return;
   try {
    const dataUrl = await compressImageFile(f);
    await idbSavePhoto('vouchers', f.name.replace(/\.[^.]+$/, '').slice(0, 36) || 'Voucher', dataUrl);
    renderPhotoGridInto('vault-photo-grid', 'vouchers');
    showToast('Voucher salvo offline no cofre');
   } catch (_) { showToast('Não foi possível salvar a imagem'); }
  };
 }
 if ($('btn-print-pdf')) $('btn-print-pdf').onclick = () => { setModalOpen('dados-modal', false); setTimeout(() => window.print(), 150); };
 if ($('btn-factory-reset')) {
  $('btn-factory-reset').onclick = () => handleFactoryResetBtn($('btn-factory-reset'));
 }
 if ($('btn-import-json') && $('inp-import-json')) {
  $('btn-import-json').onclick = () => { $('inp-import-json').value = ''; $('inp-import-json').click(); };
  $('inp-import-json').onchange = e => {
   const file = e.target.files?.[0]; if (!file) return;
   const r = new FileReader();
   r.onload = ev => openTripImportPreview(String(ev.target?.result || ''));
   r.readAsText(file);
  };
 }
 if ($('btn-import-track') && $('inp-import-track')) {
  $('btn-import-track').onclick = () => { $('inp-import-track').value = ''; $('inp-import-track').click(); };
  $('inp-import-track').onchange = e => {
   const file = e.target.files?.[0]; if (!file) return;
   const r = new FileReader();
   r.onload = ev => {
    try {
     const trk = parseGeoJsonOrGpx(String(ev.target?.result || ''), file.name);
     E.customTracks = Array.isArray(E.customTracks) ? E.customTracks : [];
     E.customTracks.push(trk);
     save();
     renderDados();
     if (activeScreen === 'roteiro' && routeViewMode === 'map') renderMapCanvas({ skipFit: true });
     showToast(`Rota "${trk.name}" adicionada (${trk.segments.length} tr. / ${trk.points.length} pt.)`);
    } catch (err) {
     showToast(err?.message || 'GeoJSON/GPX inválido');
    }
   };
   r.readAsText(file);
  };
 }
 if ($('btn-clear-tracks')) $('btn-clear-tracks').onclick = () => {
  E.customTracks = [];
  save();
  renderDados();
  if (activeScreen === 'roteiro' && routeViewMode === 'map') renderMapCanvas({ skipFit: true });
  showToast('Rotas importadas removidas');
 };
}

function openDados(tab) {
 if (tab) E.dadosTab = tab;
 const curD = DIAS[E.diaV - 1] || DIAS[0];
 if ($('dm-hdr')) $('dm-hdr').setAttribute('data-city-strip', curD.base);
 if ($('dm-crest-img') && !$('dm-crest-img').getAttribute('src')) $('dm-crest-img').src = B64_IMAGES.crest;
 setModalOpen('dados-modal', true);
 if (!guiasLoaded) {
  if ($('dm-body')) $('dm-body').innerHTML = '<div class="card" style="text-align:center;color:var(--text3)">Carregando dados offline…</div>';
  ensureGuiasLoaded().then(() => { renderDados(); $('dados-modal').scrollTop = 0; });
 } else {
  renderDados();
  $('dados-modal').scrollTop = 0;
 }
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
   if (activeFullMap && !activeFullMap.isVector) {
    try { activeFullMap.remove(); } catch (_) {}
    activeFullMap = null;
   }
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
 const GS_STOP = new Set(['o','a','os','as','de','do','da','dos','das','em','no','na','nos','nas','para','pra','com','por','um','uma','que','qual','quais','onde','como','quando','quanto','preciso','quero','fazer','ir','ver','tem','posso','meu','minha','sobre','e','ou','se','me','te','ja','vai','vou','esta','estao','dia','dias']);
 const GS_SYN = {
  comer: ['ramen','gastronomia','restaurante','almoco','jantar','mercado','ichiran','wagyu','sushi','refeicao'],
  comida: ['ramen','gastronomia','restaurante','mercado','konbini','refeicao'],
  restaurante: ['ramen','gastronomia','ichiran','gyukatsu','mercado','dotonbori','pontocho'],
  trem: ['shinkansen','jr','metro','estacao','suica','pass','narita','skyliner','yamanote'],
  metro: ['suica','estacao','jr','trem','saida','ic'],
  passagem: ['shinkansen','smartex','pass','jr','ingresso','reserva'],
  mala: ['takkyubin','bagagem','locker','despacho','yamato','peso','23kg'],
  bagagem: ['takkyubin','mala','locker','despacho','yamato','shinkansen'],
  dinheiro: ['iene','yen','saque','atm','suica','cartao','cambio','moeda','7-eleven'],
  sacar: ['atm','saque','7-eleven','dinheiro','cartao','iene'],
  comprar: ['compras','loja','sakazen','don quijote','tenis','roupa','tax-free','bic camera'],
  roupa: ['sakazen','3l','5l','big','tall','uniqlo','compras'],
  tenis: ['abc-mart','29','30','compras','nike','asics'],
  parque: ['disney','disneyland','disneysea','usj','universal','nintendo','single rider','dpa'],
  disney: ['disneyland','disneysea','fantasy springs','dpa','single rider','maihama'],
  doente: ['hospital','119','seguro','emergencia','ambulancia','medico'],
  medico: ['hospital','119','seguro','emergencia','st. luke'],
  policia: ['110','emergencia','koban','passaporte','consulado'],
  perdi: ['passaporte','koban','consulado','emergencia','contingencia'],
  falar: ['frases','japones','sumimasen','obrigado','conta','alergia','banheiro'],
  reserva: ['reservar','ingresso','prazo','smartex','disney','usj','hotel','shibuya sky'],
  chuva: ['plano b','guarda-chuva','contingencia','coberto','shopping','museu'],
  fuji: ['kawaguchiko','hakone','chureito','nuvens','webcam']
 };
 const runGlobalSearch = raw => {
  const resEl = $('gs-results');
  if (!resEl) return;
  const qFull = norm(raw || '').trim();
  if (!qFull) {
   resEl.innerHTML = '<div class="gs-item-sub" style="padding:8px 2px">Pergunte naturalmente (ex.: "onde comer ramen", "como enviar mala", "que horas ir na Disney", "tenho alergia") ou toque nos atalhos acima.</div>';
   return;
  }
  const rawTokens = qFull.split(/[^a-z0-9]+/).filter(Boolean);
  const coreTokens = rawTokens.filter(t => t.length > 1 && !GS_STOP.has(t));
  const tokens = coreTokens.length ? coreTokens : rawTokens;
  const expanded = new Set(tokens);
  for (const t of tokens) {
   for (const [k, syns] of Object.entries(GS_SYN)) {
    if (t === k || t.startsWith(k) || k.startsWith(t)) syns.forEach(s => expanded.add(s));
   }
  }
  const expArr = [...expanded];
  const scoreText = (title, body = '') => {
   const nt = norm(title || ''), nb = norm(body || ''), all = nt + ' ' + nb;
   let s = 0;
   if (nt.includes(qFull)) s += 14;
   else if (nb.includes(qFull)) s += 8;
   let matchedCore = 0;
   for (const t of tokens) {
    if (nt.includes(t)) { s += 6; matchedCore++; }
    else if (nb.includes(t)) { s += 3; matchedCore++; }
   }
   for (const syn of expArr) {
    if (tokens.includes(syn)) continue;
    if (nt.includes(syn)) s += 3;
    else if (nb.includes(syn)) s += 1.5;
   }
   if (tokens.length > 1 && matchedCore === tokens.length) s += 6;
   return s;
  };

  const scored = [];
  const pushHit = (score, htmlStr) => { if (score >= 2.5) scored.push({score, html: htmlStr}); };

  // 0. Resposta inteligente offline (via Global Search)
  let smartQaBind = null;
  try {
   if (typeof answerTabiQuestion === 'function') {
    const qa = answerTabiQuestion(raw);
    if (qa && !qa.isGeneric && qa.html) {
     smartQaBind = qa.bind;
     scored.push({score: 100, html: '<div class="gs-item" style="border-color:var(--accent-border);background:var(--accent-soft);flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;width:100%;align-items:center"><span class="gs-item-title">Resposta rápida</span><span class="gs-cat-tag" style="color:var(--accent);border-color:var(--accent-border)">Inteligente</span></div><div class="gs-item-sub" style="color:var(--text);font-size:13px">' + qa.html + '</div></div>'});
    }
   }
  } catch (_) {}

  // 1. Dias do roteiro (incluindo etapas, refeições, transporte, dicas e Plano B)
  for (const d of DIAS) {
   const stepsBlob = (d.cron || []).map(c => c.h + ' ' + c.a + ' ' + (c.d || '')).join(' ');
   const sc = scoreText('D' + d.dia + ' ' + d.foco + ' ' + d.base, (d.transporte || '') + ' ' + (d.dica || '') + ' ' + (d.refeicoes || '') + ' ' + (d.planoB || '') + ' ' + stepsBlob);
   pushHit(sc, '<button type="button" class="gs-item" data-gs-dia="' + d.dia + '"><div><div class="gs-item-title">D' + d.dia + ' · ' + esc(d.foco) + '</div><div class="gs-item-sub">' + esc(d.base) + ' · ' + formatDiaDate(d.dia) + '</div></div><span class="gs-cat-tag">Roteiro</span></button>');
  }
  // 2. Hotéis
  for (const h of HOTEIS) {
   const sc = scoreText('Hotel ' + h.nome + ' ' + h.cidade, (h.bairro || '') + ' ' + (h.endereco || '') + ' ' + (h.jpName || '') + ' ' + (h.jpAddr || ''));
   pushHit(sc, '<button type="button" class="gs-item" data-gs-hotel-jp="' + esc((h.jpName || '') + ' ' + (h.jpAddr || h.endereco || h.nome)) + '" data-gs-hotel-name="' + esc(h.nome) + '"><div><div class="gs-item-title">' + esc(h.nome) + '</div><div class="gs-item-sub">' + esc(h.cidade) + ' · Toque para copiar endereço JP</div></div><span class="gs-cat-tag">Hotel</span></button>');
  }
  // 3. Frases em japonês
  for (const fr of (GUIAS.frases_jp || [])) {
   const sc = scoreText(fr.pt, fr.jp + ' ' + fr.romaji + ' frase japones falar dizer');
   pushHit(sc, '<button type="button" class="gs-item" data-gs-phrase-pt="' + esc(fr.pt) + '" data-gs-phrase-jp="' + esc(fr.jp) + '" data-gs-phrase-rm="' + esc(fr.romaji) + '"><div><div class="gs-item-title">' + esc(fr.pt) + '</div><div class="gs-item-sub">' + esc(fr.jp) + ' · ' + esc(fr.romaji) + '</div></div><span class="gs-cat-tag">Frase JP</span></button>');
  }
  // 4. Gastronomia & Lojas
  for (const g of [...(GUIAS.gastronomia || []), ...(GUIAS.lembrancinhas_eletronicos || [])]) {
   const sc = scoreText(g.nome, g.desc + ' comida restaurante loja compras');
   pushHit(sc, '<a class="gs-item" href="' + esc(g.url) + '" target="_blank" rel="noopener noreferrer"><div><div class="gs-item-title">' + esc(g.nome) + '</div><div class="gs-item-sub">' + esc(g.desc) + '</div></div><span class="gs-cat-tag">Maps</span></a>');
  }
  // 5. Pré-Reservas & Takkyubin
  for (const r of PRE_RESERVAS) {
   const sc = scoreText(r.item, r.base + ' ' + r.canal + ' ' + r.prazo + ' reserva ingresso');
   pushHit(sc, '<a class="gs-item" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer"><div><div class="gs-item-title">' + esc(r.item) + '</div><div class="gs-item-sub">' + esc(r.canal) + ' · ' + esc(r.prazo) + '</div></div><span class="gs-cat-tag">Reserva</span></a>');
  }
  for (const tk of TAKKYUBIN_CARDS) {
   const sc = scoreText('Takkyubin ' + tk.dia + ' ' + tk.rota, tk.hotel + ' ' + tk.checkin + ' mala bagagem envio');
   pushHit(sc, '<button type="button" class="gs-item" data-gs-phrase-pt="' + esc('Takkyubin · ' + tk.dia) + '" data-gs-phrase-jp="' + esc(tk.jp) + '" data-gs-phrase-rm="' + esc(tk.hotel + ' · ' + tk.checkin) + '"><div><div class="gs-item-title">Takkyubin · ' + esc(tk.dia) + ' (' + esc(tk.rota) + ')</div><div class="gs-item-sub">' + esc(tk.hotel) + ' · Toque para abrir cartão JP</div></div><span class="gs-cat-tag">Mala</span></button>');
  }
  // 6. Checklist
  for (const ck of getAllCK()) {
   const sc = scoreText(ck.t, (ck.d || '') + ' ' + (ck.c || '') + ' checklist mala levar');
   const done = Boolean(E.ck[ck.id]);
   pushHit(sc, '<button type="button" class="gs-item" data-gs-ck="1"><div><div class="gs-item-title">' + (done ? svgIcon('check', 'ui-ico-sm') + ' ' : '') + esc(ck.t) + '</div><div class="gs-item-sub">' + esc(ck.d || ck.c || 'Checklist') + '</div></div><span class="gs-cat-tag">Checklist</span></button>');
  }
  // 7. Emergências, Parques, Compras, Transporte, Bagagem, Tax-Free, Alfândega, Etiqueta, Contingência
  for (const em of (GUIAS.emergencias || [])) {
   const sc = scoreText(em.t + ' ' + em.c, em.d + ' emergencia sos telefone ajuda');
   pushHit(sc, '<div class="gs-item"><div><div class="gs-item-title">' + esc(em.t) + ' · ' + esc(em.c) + '</div><div class="gs-item-sub">' + esc(em.d) + '</div></div><span class="gs-cat-tag">SOS</span></div>');
  }
  const allGuides = [
   ...(GUIAS.parques_vjw || []), ...(GUIAS.transporte_estacoes || []),
   ...(GUIAS.regras_bagagem || []), ...(GUIAS.taxfree || []),
   ...(GUIAS.alfandega_brasil || []), ...(GUIAS.valores_moeda_jp || []),
   ...(GUIAS.etiqueta || []), ...(GUIAS.contingencia || [])
  ];
  for (const g of allGuides) {
   const sc = scoreText(g.t, g.d);
   pushHit(sc, '<div class="gs-item"><div><div class="gs-item-title">' + esc(g.t) + '</div><div class="gs-item-sub">' + esc(g.d) + '</div></div><span class="gs-cat-tag">Guia</span></div>');
  }
  for (const c of (GUIAS.compras || [])) {
   for (const it of (c.itens || [])) {
    const sc = scoreText(it.l + ' ' + c.cidade, it.d + ' compras loja');
    pushHit(sc, '<div class="gs-item"><div><div class="gs-item-title">' + esc(it.l) + ' (' + esc(c.cidade) + ')</div><div class="gs-item-sub">' + esc(it.d) + '</div></div><span class="gs-cat-tag">Compras</span></div>');
   }
  }

  scored.sort((a, b) => b.score - a.score);
  resEl.innerHTML = scored.length
   ? scored.slice(0, 20).map(x => x.html).join('')
   : '<div class="gs-item-sub" style="padding:8px 2px">Nenhum resultado encontrado. Tente palavras-chave como "ramen", "Disney", "mala", "Suica" ou "hotel".</div>';
  if (smartQaBind) smartQaBind(resEl);
 };
 const openGlobalSearch = (q = '') => {
  setModalOpen('global-search-modal', true);
  if (typeof q === 'string' && q && $('gs-input')) $('gs-input').value = q;
  else if (typeof q === 'string' && q === '' && $('gs-input') && document.activeElement?.id === 'btn-uteis-search') $('gs-input').value = '';
  ensureGuiasLoaded().then(() => runGlobalSearch($('gs-input')?.value || ''));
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
  if (activeScreen === 'roteiro' && routeViewMode === 'map') {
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
   syncMapViewportMetrics();
   if (activeFullMap) { try { activeFullMap.invalidateSize(); } catch (_) {} }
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
