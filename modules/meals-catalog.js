// @ts-check
// Japão 2027 — Catálogo de Refeições & Restaurantes (lazy-loaded)
window.renderHojeMeals = function renderHojeMeals(d) {
 if (!d) return;
 const mealsArr = d.mealsRich || [];
 const mealBox = $('meal-list');
 if (mealBox) mealBox.dataset.renderedDay = String(d.dia);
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
};
