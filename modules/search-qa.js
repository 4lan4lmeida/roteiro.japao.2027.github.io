// @ts-check
// Japão 2027 — Busca Global & Assistente Q&A Offline (lazy-loaded)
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

window.__getTabiSuggestionsImpl = getTabiSuggestions;
window.__answerTabiQuestionImpl = answerTabiQuestion;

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

window.__runGlobalSearchImpl = runGlobalSearch;
window.__openGlobalSearchImpl = openGlobalSearch;
window.__searchLoaded = true;
