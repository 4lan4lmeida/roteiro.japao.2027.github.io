// @ts-check
// Japão 2027 — Dados da Viagem, ICS/CSV, Export/Import Modular & GeoJSON/GPX (lazy-loaded)
function __exportCalendarICSRaw() {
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

function __exportGastosCSVRaw() {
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

async function __buildTripPackageRaw(selectedModules) {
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

async function __exportTripPackageJSONRaw(opts = {}) {
 const sel = Array.isArray(opts.modules) && opts.modules.length ? opts.modules : [...TRIP_MODULE_KEYS];
 const pkg = await __buildTripPackageRaw(sel);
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

function __exportBackupJSONRaw() {
 return __exportTripPackageJSONRaw({ modules: [...TRIP_MODULE_KEYS] });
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

function __renderTripImportPreviewBodyRaw() {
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

async function __openTripImportPreviewRaw(raw) {
 try {
  const parsed = parseTripImportInput(raw);
  if (parsed.modules.guias && !guiasLoaded) await ensureGuiasLoaded();
  _pendingImportPlan = parsed;
  const dlg = /** @type {HTMLDialogElement|null} */ ($('trip-import-dialog'));
  if (!dlg) {
   // Headless / fallback commit in merge mode
   __commitTripImportRaw(Object.keys(parsed.modules), 'merge');
   return;
  }
  const mergeRadio = /** @type {HTMLInputElement|null} */ (dlg.querySelector('input[name="tid-mode"][value="merge"]'));
  if (mergeRadio) mergeRadio.checked = true;
  if ($('tid-mod-list')) $('tid-mod-list').innerHTML = '';
  __renderTripImportPreviewBodyRaw();
  if (typeof dlg.showModal === 'function') {
   if (!dlg.open) dlg.showModal();
  } else {
   dlg.setAttribute('open', '');
  }
 } catch (err) {
  showToast(err?.message ? `Erro no JSON: ${err.message}` : 'Arquivo inválido ou corrompido');
 }
}

function __commitTripImportRaw(selectedKeys, mode) {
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
  if (typeof window.__resetActiveFullMap === 'function') window.__resetActiveFullMap();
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

function __importBackupJSONRaw(raw) {
 return __openTripImportPreviewRaw(raw);
}

// ===== GEOJSON / GPX ROUTE IMPORT =====
function __parseGeoJsonOrGpxRaw(raw, fileName = 'Rota') {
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

function __handleFactoryResetBtnRaw(b) {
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

function __renderDadosRaw() {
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
 if ($('btn-export-json')) $('btn-export-json').onclick = () => __exportTripPackageJSONRaw({ modules: [...TRIP_MODULE_KEYS] });
 if ($('btn-export-modular-json')) $('btn-export-modular-json').onclick = () => {
  const checked = [...document.querySelectorAll('#mod-exp-grid input[type="checkbox"]:checked')].map(el => /** @type {HTMLInputElement} */ (el).value);
  if (!checked.length) { showToast('Selecione ao menos um módulo'); return; }
  __exportTripPackageJSONRaw({ modules: checked });
 };
 if ($('btn-toggle-paste-json')) $('btn-toggle-paste-json').onclick = () => {
  $('patch-paste-box')?.classList.toggle('is-hidden');
  $('txt-paste-json')?.focus();
 };
 if ($('btn-analyze-paste-json')) $('btn-analyze-paste-json').onclick = () => {
  const val = /** @type {HTMLTextAreaElement|null} */ ($('txt-paste-json'))?.value || '';
  if (!val.trim()) { showToast('Cole um JSON antes de analisar'); return; }
  __openTripImportPreviewRaw(val);
 };
 if ($('btn-reset-trip-overrides')) $('btn-reset-trip-overrides').onclick = () => {
  if (confirm('Restaurar roteiro, hotéis, checklist e guias para o padrão original? Seus gastos e checks pessoais serão mantidos.')) {
   resetTripOverrides('all');
  }
 };
 if ($('btn-export-csv')) $('btn-export-csv').onclick = exportGastosCSV;
 if ($('btn-export-ics-top')) $('btn-export-ics-top').onclick = () => {
  if (confirm('Deseja baixar a agenda completa da viagem (.ics) para o seu calendário?')) __exportCalendarICSRaw();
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
  $('btn-factory-reset').onclick = () => __handleFactoryResetBtnRaw($('btn-factory-reset'));
 }
 if ($('btn-import-json') && $('inp-import-json')) {
  $('btn-import-json').onclick = () => { $('inp-import-json').value = ''; $('inp-import-json').click(); };
  $('inp-import-json').onchange = e => {
   const file = e.target.files?.[0]; if (!file) return;
   const r = new FileReader();
   r.onload = ev => __openTripImportPreviewRaw(String(ev.target?.result || ''));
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
     const trk = __parseGeoJsonOrGpxRaw(String(ev.target?.result || ''), file.name);
     E.customTracks = Array.isArray(E.customTracks) ? E.customTracks : [];
     E.customTracks.push(trk);
     save();
     __renderDadosRaw();
     if (activeScreen === 'roteiro' && routeViewMode === 'map' && typeof renderMapCanvas === 'function') renderMapCanvas({ skipFit: true });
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
  __renderDadosRaw();
  if (activeScreen === 'roteiro' && routeViewMode === 'map' && typeof renderMapCanvas === 'function') renderMapCanvas({ skipFit: true });
  showToast('Rotas importadas removidas');
 };
}

function __openDadosRaw(tab) {
 if (tab) E.dadosTab = tab;
 const curD = DIAS[E.diaV - 1] || DIAS[0];
 if ($('dm-hdr')) $('dm-hdr').setAttribute('data-city-strip', curD.base);
 if ($('dm-crest-img') && !$('dm-crest-img').getAttribute('src')) $('dm-crest-img').src = B64_IMAGES.crest;
 setModalOpen('dados-modal', true);
 if (!guiasLoaded) {
  if ($('dm-body')) $('dm-body').innerHTML = '<div class="card" style="text-align:center;color:var(--text3)">Carregando dados offline…</div>';
  ensureGuiasLoaded().then(() => { __renderDadosRaw(); $('dados-modal').scrollTop = 0; });
 } else {
  __renderDadosRaw();
  $('dados-modal').scrollTop = 0;
 }
}

window.__exportCalendarICSImpl = __exportCalendarICSRaw;
window.__exportGastosCSVImpl = __exportGastosCSVRaw;
window.__buildTripPackageImpl = __buildTripPackageRaw;
window.__exportTripPackageJSONImpl = __exportTripPackageJSONRaw;
window.__exportBackupJSONImpl = __exportBackupJSONRaw;
window.__openTripImportPreviewImpl = __openTripImportPreviewRaw;
window.__commitTripImportImpl = __commitTripImportRaw;
window.__renderTripImportPreviewBodyImpl = __renderTripImportPreviewBodyRaw;
window.__importBackupJSONImpl = __importBackupJSONRaw;
window.__parseGeoJsonOrGpxImpl = __parseGeoJsonOrGpxRaw;
window.__handleFactoryResetBtnImpl = __handleFactoryResetBtnRaw;
window.__renderDadosImpl = __renderDadosRaw;
window.__openDadosImpl = __openDadosRaw;
window.__dadosLoaded = true;
