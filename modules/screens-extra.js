// @ts-check
// Japão 2027 — Telas Secundárias: Roteiro, Gastos, Checklist & Úteis (lazy-loaded)
function __renderGruQuotaBoxRaw() {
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

function __renderRoteiroRaw() {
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

function __openDayModalRaw(n) {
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
function __renderGastosRaw() {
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

function __pushGastoRaw(v, cat, desc, met, diaNum) {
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

function __syncQuickCategoryPillsRaw() {
 const cur = $('mgcat')?.value || 'alimentacao';
 document.querySelectorAll('[data-quick-cat]').forEach(btn => {
  btn.setAttribute('aria-pressed', String(btn.dataset.quickCat === cur));
 });
}

function __openQuickGastoModalRaw() {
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

function __openSuicaModalRaw() {
 $('suica-val').value = '3000';
 setFieldError('suica-val', 'suica-err', '');
 updateLiveBrlPreview('suica-val', 'suica-brl-preview');
 setModalOpen('suica-modal', true);
}

function __openEditGastoModalRaw(id) {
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

function __saveEditGastoRaw() {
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

function __renderCKRaw() {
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

function __renderGuiasRaw() {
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
  <img src="./assets/hero-uteis.jpg" alt="Guia prático e referências para o Japão" width="960" height="540" loading="eager">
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


window.__renderGruQuotaBoxImpl = __renderGruQuotaBoxRaw;
window.__renderRoteiroImpl = __renderRoteiroRaw;
window.__openDayModalImpl = __openDayModalRaw;
window.__renderGastosImpl = __renderGastosRaw;
window.__pushGastoImpl = __pushGastoRaw;
window.__syncQuickCategoryPillsImpl = __syncQuickCategoryPillsRaw;
window.__openQuickGastoModalImpl = __openQuickGastoModalRaw;
window.__openSuicaModalImpl = __openSuicaModalRaw;
window.__openEditGastoModalImpl = __openEditGastoModalRaw;
window.__saveEditGastoImpl = __saveEditGastoRaw;
window.__renderCKImpl = __renderCKRaw;
window.__renderGuiasImpl = __renderGuiasRaw;
window.__screensLoaded = true;
