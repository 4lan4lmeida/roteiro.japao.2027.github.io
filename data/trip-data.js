// Japão 2027 — Dados estruturados (Fase 1)
const DIAS = [
 {
  "dia": 1,
  "base": "Tóquio",
  "foco": "Chegada (24/10) + Ginza leve",
  "risco": "baixo",
  "hotel": "Sotetsu Fresa Inn Ginza-Sanchome",
  "hotelEnd": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061",
  "transporte": "Saída Sorocaba sex 22/10 à noite → GRU → Japão 24/10 · Keisei Narita Skyaccess / Access Express (direto Higashi-Ginza, ~65 min, sem baldeação) ou N'EX trecho único → Tokyo Station + 1 parada Marunouchi",
  "horarios": "Desembarque previsto 12:00–16:00 JST · Trem ~14:30 · Check-in ~15:40 (libera às 15:00) · Jantar leve 19:00",
  "atrHorarios": "Access Express (Higashi-Ginza): ~06:00–22:45 · N'EX (Tokyo Station): 1º ~07:40, último ~21:45",
  "refeicoes": "Café: voo · Almoço: Sukiya (Ginza/Kyobashi) · Jantar: konbini",
  "pagamento": "Hotel: cartão. Konbini: dinheiro. Metrô: Suica.",
  "passes": "Welcome Suica (cartão vermelho, depósito ¥ 0, validade 28 dias) ou Suica no Apple Wallet.",
  "planoB": "Se chegar tarde: hotel, konbini, dormir. Sem programa.",
  "cortar": "Kabukicho, observatório, deslocamento extra.",
  "manter": "Visit Japan Web QR (ou formulário em papel), guichê humano na imigração (adesivo Landing Permission automático no passaporte; JESTA só previsto p/ FY 2028), eSIM/Welcome Suica, Saque 1 ATM 7-Eleven, check-in 15:00.",
  "dica": "Visto: isenção para brasileiros até 29/09/2029 (passaporte eletrônico). Brasileiros entram pelo guichê humano e recebem automaticamente o adesivo Landing Permission no passaporte (sem portão automático nem necessidade de pedir carimbo físico; JESTA só previsto para FY 2028). O Visit Japan Web é gratuito e opcional; salve o QR offline ou use o formulário em papel no aeroporto. Cartão IC (1 por pessoa): no iPhone use Apple Wallet; no Android internacional (sem chip FeliCa japonês), compre o Welcome Suica (cartão vermelho: depósito ¥ 0 e validade de 28 dias, cobrindo toda a viagem — evita perder o depósito de ¥ 500 do Suica verde, que não é reembolsável na saída por Osaka/KIX). Transporte (¥ 4.500 previstos = Access Express ¥ 1.420 + carga inicial Welcome Suica ¥ 3.000): o Keisei Access Express vai direto de Narita a Higashi-Ginza (~65 min, Saída A8, ~2 min a pé). Se o multi-city chegar por Haneda (HND), a Keikyu/Asakusa Line leva direto a Higashi-Ginza em ~30 min. Pouso típico saindo de GRU na sexta à noite ocorre entre 12:00 e 16:00 JST; não ancore reservas antes das 16:00.",
  "notaExcel": "Saída Sorocaba sex 22/10 à noite; chegada Japão dom 24/10.",
  "koyo": null,
  "tag": null,
  "food": 4500,
  "transp": 4500,
  "ingressos": 0,
  "hotelYen": 10000,
  "compras": 0,
  "dinheiro": 3500,
  "reservas": [
   {
    "item": "Ativar eSIM + Suica + Visit Japan Web (opcional)",
    "canal": "Visit Japan Web",
    "url": "https://vjw-lp.digital.go.jp/en/",
    "prazo": "Sugestão: preparar com antecedência; reconfirmar antes da viagem",
    "urgencia": "alta",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "13:00",
    "a": "Desembarque e imigração (guichê humano + adesivo Landing Permission automático)",
    "como": "Siga as placas de imigração para o guichê humano (brasileiros recebem automaticamente o adesivo Landing Permission no passaporte; JESTA só previsto para FY 2028). O Visit Japan Web é opcional; há formulário em papel no aeroporto. Guarde o passaporte para compras Tax-Free. Nota de horário: saindo de GRU na sexta à noite, o pouso típico em Tóquio ocorre entre 12:00 e 16:00 JST — não ancore reservas antes das 16:00 e ajuste trem e check-in ao pouso real.",
    "mapNome": "Aeroporto Narita (NRT)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Narita+International+Airport",
    "coords": [
     35.772,
     140.3929
    ]
   },
   {
    "h": "14:00",
    "a": "Ativar eSIM e Welcome Suica (1 cartão por pessoa)",
    "como": "Ative o eSIM nas configurações do celular. Para IC card (1 cartão individual por pessoa): no iPhone, adicione Suica direto no Apple Wallet (aceita Mastercard/Amex); no Android internacional (sem chip FeliCa japonês), compre o Welcome Suica (cartão vermelho) na máquina JR East: depósito ¥ 0 e validade de 28 dias (cobre toda a viagem e evita perder o depósito de ¥ 500 do Suica verde, que não é reembolsável na saída por Osaka/KIX).",
    "mapNome": "JR East Travel Service Center Narita",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=JR+East+Travel+Service+Center+Narita+Airport",
    "coords": [
     35.7654,
     140.3863
    ]
   },
   {
    "h": "14:15",
    "a": "Saque ATM 7-Bank (7-Eleven) no aeroporto",
    "como": "Use o caixa internacional 7-Bank dentro do terminal (funciona 24h) para fazer o Saque 1 (~¥ 25.000 em espécie, selecionando sempre 'Charge in JPY' — nunca BRL/DCC! Guia de gasto do dia: ¥ 3.500).",
    "mapNome": "7-Bank ATM Narita",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Seven+Bank+ATM+Narita+Airport",
    "coords": [
     35.7642,
     140.3855
    ]
   },
   {
    "h": "14:30",
    "a": "Trem Access Express (direto Higashi-Ginza) ou N'EX trecho único → Tokyo/Ginza",
    "como": "Orçamento de transporte (¥ 4.500): Access Express ¥ 1.420 + carga inicial Suica ¥ 3.000. Para ir direto sem baldeação com a mala, pegue o Keisei Narita Skyaccess / Access Express (aceita Suica) até Higashi-Ginza (~65 min) — ATENÇÃO ao painel da plataforma: embarque no trem com destino Haneda Airport ou Nishi-Magome (via Asakusa Line; trens para Keisei-Ueno não param em Higashi-Ginza). Saia pela Saída A8 (~2 min a pé). Alternativa: trecho único do N'EX até Tokyo Station (~55 min) + 1 parada Marunouchi até Ginza (Saída A13, ~3 min) ou táxi curto. (Se chegar por Haneda, Keikyu/Asakusa Line vai direto a Higashi-Ginza em ~30 min.)",
    "mapNome": "Estação Higashi-Ginza (Saída A8)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Higashi-Ginza+Station+Exit+A8+Tokyo",
    "coords": [
     35.6695,
     139.7675
    ]
   },
   {
    "h": "15:40",
    "a": "Check-in Sotetsu Fresa Inn Ginza-Sanchome (quarto libera às 15:00)",
    "como": "Caminhe ~2 min da Saída A8 (Higashi-Ginza) ou ~3 min da Saída A13 (Ginza) até 3-8-4 Ginza. Chegada estimada ~15:40 saindo no trem das 14:30 (se pousar mais cedo e chegar antes das 15:00, a recepção guarda a mala).",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   },
   {
    "h": "19:00",
    "a": "Jantar leve — konbini ou Sukiya perto de Ginza",
    "como": "A pé em torno do hotel (7-Eleven, FamilyMart, Lawson 24h ou Sukiya / Matsuya perto de Ginza/Kyobashi). Não durma antes das 21:00 locais para ajustar o fuso (+12h).",
    "mapNome": "Sukiya Ginza / Kyobashi",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sukiya+Ginza+Tokyo",
    "coords": [
     35.6745,
     139.7688
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "url": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo"
   },
   {
    "nome": "Estação Higashi-Ginza (Saída A8)",
    "url": "https://www.google.com/maps/search/?api=1&query=Higashi-Ginza+Station+Exit+A8+Tokyo"
   },
   {
    "nome": "Sukiya Ginza / Kyobashi",
    "url": "https://www.google.com/maps/search/?api=1&query=Sukiya+Ginza+Tokyo"
   }
  ],
  "transicaoVoo": "Saída de Sorocaba na sexta 22/10 à noite → GRU (chegada com 3h+ de antecedência) → pouso no Japão dom 24/10. Manter garrafa vazia para encher após raio-X, hidratar no voo e buscar luz natural até 17:00 para ajustar o relógio biológico.",
  "fusoSono": "Fuso: +12h em relação a Brasília. Não dormir antes das 21:00 locais no Dia 1 para acordar bem no Dia 2.",
  "plataforma": "Skyaccess / N'EX",
  "saidaEstacao": "Higashi-Ginza: Saída A8 (2 min a pé até o hotel) · Ginza: Saída A13 (3 min) · Ginza-itchome: Saída 10 (3 min).",
  "stationBanner": {
   "saida": "Higashi-Ginza: Saída A8 (2 min a pé até Sotetsu Fresa Inn) · Ginza: Saída A13 (3 min)",
   "lockers": "Recepção guarda a mala antes do check-in; ou Coin Lockers em Ginza / Tokyo Station (aceitam Suica)",
   "trem": "Keisei Access Express (direto NRT → Higashi-Ginza, ~65 min) ou N'EX trecho único → Tokyo Station + Marunouchi"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Refeição servida no voo",
    "detalhe": "Hidratar bem no voo e encher garrafa após o raio-X.",
    "horario": "Em trânsito",
    "pagamento": "Incluso no voo",
    "url": ""
   },
   {
    "turno": "Almoço / Lanche",
    "local": "Sukiya / Matsuya (Ginza / Kyobashi)",
    "detalhe": "Tigela rápida de arroz com carne bovina fatiada (~¥ 500–900 (referência)).",
    "horario": "~14:30 · 24h (confirmar horário local)",
    "pagamento": "Dinheiro / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Sukiya+Ginza+Tokyo"
   },
   {
    "turno": "Jantar leve",
    "local": "Konbini (7-Eleven / Lawson / FamilyMart — Ginza)",
    "detalhe": "Onigiri, bentô leve e isotônico para dormir no horário local.",
    "horario": "~19:00 · 24h",
    "pagamento": "Dinheiro / Suica",
    "url": "https://www.google.com/maps/search/?api=1&query=7-Eleven+Ginza+3-chome+Tokyo"
   }
  ],
  "rotaGuia": "Pouso típico entre 12:00 e 16:00 JST (não ancore reservas antes das 16:00). Faça imigração no guichê humano, retire Welcome Suica (¥ 0 depósito) e embarque no Access Express com destino Haneda Airport ou Nishi-Magome (¥ 1.420) direto a Higashi-Ginza."
 },
 {
  "dia": 2,
  "base": "Tóquio",
  "foco": "Shibuya + Harajuku + Tênis 29–30 cm & Pokémon",
  "risco": "baixo",
  "hotel": "Sotetsu Fresa Inn Ginza-Sanchome",
  "hotelEnd": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061",
  "transporte": "Metrô Chiyoda (Hibiya → Meiji-jingumae/Harajuku, ~15 min) ou Ginza Line (Ginza → Omotesando) → caminhada Takeshita (~10 min) → Shibuya → retorno direto Metrô Ginza Line (Shibuya → Ginza, ~15 min)",
  "horarios": "Café 08:00 · Almoço 12:30 · Jantar 18:30",
  "atrHorarios": "Meiji Jingu: 05:40–16:40 (outubro) · Age.3 Harajuku: 10:00–19:00 · Shibuya PARCO: 11:00–21:00 · Shibuya Sky (opcional): 10:00–22:30 (¥ 3.400 online pós-15:00)",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Lanche: Age.3 Harajuku · Almoço: Sushiro · Jantar: livre / depachika",
  "pagamento": "Lojas e Sushiro: cartão (devolução de imposto após confirmação alfandegária na saída; processo e pagamento conforme a loja). Metrô: Suica.",
  "passes": "Suica resolve tudo.",
  "planoB": "Se cheio: Meiji Jingu + Shibuya Crossing + lojas prioritárias.",
  "cortar": "Omotesando longo, compras sem foco.",
  "manter": "Meiji Jingu, ABC-MART Shibuya (29–30 cm) e Shibuya PARCO 6F.",
  "dica": "Ordem sem zigue-zague: 09:00 Meiji Jingu (silencioso cedo; pegue Chiyoda Line de Hibiya até Meiji-jingumae ou Ginza Line até Omotesando) → 10:15 Takeshita Street + Age.3 Harajuku (abre 10:00) (cream brûlée fried sandwich) → 12:30 Sushiro Shibuya → 14:30 ABC-MART Grand Stage (pedir tênis em cm: 29–30 cm; não estrear em parque) + Shibuya PARCO 6F. Se precisar de mala extra, MEGA Don Quijote Shibuya fica a 5 min (prefira deixar p/ Osaka D18/D20 para não pagar Takkyubin extra). Upgrade opcional — Shibuya Sky no pôr do sol (~16:00–16:15, pôr do sol ~16:50 em fim de outubro): único observatório principal da etapa Tóquio (¥ 3.400 online para entradas após 15:00, ref. 2026; não somado ao orçamento base). Abre exatamente 14 dias antes à meia-noite JST (domingo 10/10/2027 às 12:00 BRT (00:00 JST de 11/10)) e esgota em minutos; desde nov/2026 visitantes estrangeiros entram com passaporte original (sem boné/bolsa no terraço; lockers de ¥ 100 no 46F). Regra Tax-Free do recibo único (vigente desde 01/11/2026): mínimo de ¥ 5.000 (sem imposto) por loja/dia, sem saco lacrado e sem distinção gerais/consumíveis; cada recibo é validado como bloco único (se consumir ou perder 1 único item da nota no Japão, o recibo inteiro perde o reembolso). Separe no caixa o que vai consumir no Japão das compras Tax-Free e guarde as embalagens originais até a alfândega em KIX (o caixa cobra o valor cheio +10% na hora e o reembolso cai dias depois da validação em KIX). Compras D2: ABC-MART Grand Stage Shibuya e Shibuya PARCO 6F (Pokémon Center + Nintendo Tokyo). Dica Tax-Free: concentre compras elegíveis em cartão de conta global com saldo direto em JPY (ex.: Wise) para evitar dupla conversão e perda de IOF no estorno pós-KIX.",
  "notaExcel": null,
  "koyo": null,
  "tag": null,
  "food": 4500,
  "transp": 1000,
  "ingressos": 0,
  "hotelYen": 10000,
  "compras": 35000,
  "dinheiro": 2000,
  "reservas": [],
  "cron": [
   {
    "h": "08:00",
    "a": "Café em konbini ou padaria local perto do hotel",
    "como": "Hotéis sem café da manhã incluso: pegue café/onigiri no konbini ou padaria ao lado do hotel em Ginza e saia às 08:40.",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   },
   {
    "h": "09:00",
    "a": "Metrô Chiyoda / Ginza Line → Harajuku + Meiji Jingu",
    "como": "Caminhe ~5 min até a estação Hibiya e pegue a Metrô Chiyoda Line (~15 min) até Meiji-jingumae (Harajuku, Saída 2 em frente à ponte do santuário) — ou vá de Ginza Line até Omotesando (~12 min) e caminhe ~10 min até o Meiji Jingu (05:40–16:40 em outubro).",
    "mapNome": "Meiji Jingu",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Meiji+Jingu+Shibuya+Tokyo",
    "coords": [
     35.6764,
     139.6993
    ]
   },
   {
    "h": "10:15",
    "a": "Takeshita Street + Age.3 Harajuku",
    "como": "Atravesse a rua em frente à estação Harajuku para a Takeshita Street. A Age.3 Harajuku abre às 10:00 (10:00–19:00): passar logo após o Meiji Jingu (~10:15) evita a fila do almoço para o sanduíche frito de cream brûlée.",
    "mapNome": "Age.3 Harajuku",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Age.3+Harajuku+Tokyo",
    "coords": [
     35.6708,
     139.7052
    ]
   },
   {
    "h": "12:30",
    "a": "Almoço: Sushiro Shibuya",
    "como": "Caminhe ~12 min pela Meiji-dori até Shibuya ou pegue 1 parada na JR Yamanote (2 min) e saia pela Hachiko Exit. Retire senha na tela touchscreen do Sushiro (11:00–23:00 (confirmar horário local)).",
    "mapNome": "Sushiro Shibuya",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sushiro+Shibuya+Tokyo",
    "coords": [
     35.6596,
     139.6974
    ]
   },
   {
    "h": "14:30",
    "a": "ABC-MART Grand Stage Shibuya (29–30 cm) + Shibuya PARCO 6F",
    "como": "A pé em Shibuya (~5 min do cruzamento). Na ABC-MART, peça numeração em centímetros (29,0 / 29,5 / 30,0 cm). Regra Tax-Free (01/11/2026+): mínimo ¥ 5.000 (sem imposto) por loja/dia, sem saco lacrado e recibo único (não consuma nem perca 1 item da nota; separe no caixa o que vai usar no Japão e guarde embalagens originais até KIX — o caixa cobra +10% e o reembolso cai pós-validação em KIX). Depois suba ao 6º andar do Shibuya PARCO (11:00–21:00) para Pokémon Center e Nintendo Tokyo.",
    "mapNome": "ABC-MART Grand Stage Shibuya",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=ABC-MART+Grand+Stage+Shibuya+Tokyo",
    "coords": [
     35.6611,
     139.6987
    ]
   },
   {
    "h": "18:30",
    "a": "Shibuya Crossing e jantar (retorno direto Metrô Ginza Line → Ginza)",
    "como": "Opcional antes do jantar (~16:00–17:30): Shibuya Sky no pôr do sol (¥ 3.400 online pós-15:00, reservar domingo 10/10/2027 às 12:00 BRT — 00:00 JST de 11/10; levar passaporte original). Depois, veja o cruzamento iluminado em frente à Hachiko Exit, jante em Shibuya ou nos depachikas de Ginza (Matsuya / Mitsukoshi) e volte direto pela Metrô Ginza Line (Shibuya → Ginza, ~15 min sem baldeação).",
    "mapNome": "Shibuya PARCO / Crossing",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Shibuya+PARCO+Tokyo",
    "coords": [
     35.662,
     139.6989
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Meiji Jingu",
    "url": "https://www.google.com/maps/search/?api=1&query=Meiji+Jingu+Shibuya+Tokyo"
   },
   {
    "nome": "Takeshita Street",
    "url": "https://www.google.com/maps/search/?api=1&query=Takeshita+Street+Harajuku+Tokyo"
   },
   {
    "nome": "Sushiro Shibuya",
    "url": "https://www.google.com/maps/search/?api=1&query=Sushiro+Shibuya+Tokyo"
   },
   {
    "nome": "ABC-MART Grand Stage Shibuya",
    "url": "https://www.google.com/maps/search/?api=1&query=ABC-MART+Grand+Stage+Shibuya+Tokyo"
   },
   {
    "nome": "Shibuya PARCO (Pokémon Center & Nintendo)",
    "url": "https://www.google.com/maps/search/?api=1&query=Shibuya+PARCO+Tokyo"
   },
   {
    "nome": "Age.3 Harajuku (Cream Brûlée Sandwich)",
    "url": "https://www.google.com/maps/search/?api=1&query=Age.3+Harajuku+Tokyo"
   }
  ],
  "fusoSono": "Exposição à luz solar pela manhã (Meiji Jingu às 09:00) consolida o fuso e protege o despertar às 06:30 no Dia 3 (Disneyland).",
  "plataforma": "Metrô Linha Ginza",
  "saidaEstacao": "Harajuku: Omotesando/Meiji Jingu Exit · Shibuya: Hachiko Exit (acesso direto ao cruzamento, ABC-MART e Shibuya PARCO).",
  "stationBanner": {
   "saida": "Harajuku: Omotesando/Meiji Jingu Exit · Shibuya: Hachiko Exit (cruzamento, ABC-MART e PARCO)",
   "lockers": "Coin Lockers na Estação Shibuya (próximo à Hachiko Exit / subsolo) para guardar compras da tarde",
   "trem": "Metrô Chiyoda (Hibiya → Meiji-jingumae, ~15 min) · retorno direto Metrô Ginza Line (Shibuya → Ginza, ~15 min)"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (hotéis sem café incluso)",
    "detalhe": "Café rápido antes de sair às 08:40 para pegar o Meiji Jingu vazio.",
    "horario": "07:00–08:30",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Lanche da manhã",
    "local": "Age.3 Harajuku",
    "detalhe": "Cream Brûlée Fried Sandwich; abre às 10:00, ir às ~10:15 evita fila.",
    "horario": "10:00–19:00 (confirmar horário local)",
    "pagamento": "Cartão / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Age.3+Harajuku+Tokyo"
   },
   {
    "turno": "Almoço",
    "local": "Sushiro Shibuya",
    "detalhe": "Sushi na esteira com pedido em tablet em inglês (~¥ 1.500–2.500/pessoa (referência)).",
    "horario": "11:00–23:00 (confirmar horário local)",
    "pagamento": "Cartão / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Sushiro+Shibuya+Tokyo"
   },
   {
    "turno": "Jantar",
    "local": "Depachika Ginza (Matsuya / Mitsukoshi) ou Shibuya",
    "detalhe": "Subsolos gastronômicos em Ginza (a poucos minutos do hotel) dão descontos em bentôs após 19:30.",
    "horario": "Até 20:00–20:30 (confirmar horário local)",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Matsuya+Ginza+Tokyo"
   }
  ],
  "rotaGuia": "Saia de Hibiya (Chiyoda Line) ou Ginza (Ginza Line) até Harajuku/Omotesando, caminhe por Takeshita até Shibuya e volte direto pela Ginza Line até Ginza."
 },
 {
  "dia": 3,
  "base": "Tóquio",
  "foco": "Tokyo Disneyland",
  "risco": "medio",
  "hotel": "Sotetsu Fresa Inn Ginza-Sanchome",
  "hotelEnd": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061",
  "transporte": "Metrô Yurakucho (Ginza-itchome → Shin-Kiba, ~11 min) + JR Keiyo Line → Maihama (~6 min) — ou Tokyo Station + JR Keiyo Line (~15 min). Confirmar plataforma na estação",
  "horarios": "Catraca 07:45–08:30 · Entrada 08:45 · Almoço <12:00 · Encerramento 21:00",
  "atrHorarios": "Disneyland: 09:00–21:00 (portões costumam abrir 15–30 min antes)",
  "refeicoes": "Café: konbini · Almoço: Mobile Order antes das 12h (Hungry Bear) · Jantar: parque/retorno",
  "pagamento": "Cartão + Suica + ¥3.000 espécie.",
  "passes": "IC card.",
  "planoB": "Focar 3–4 atrações principais e sair sem estender se cansar.",
  "cortar": "Compras longas no World Bazaar.",
  "manter": "Entrada cedo e atrações prioritárias.",
  "dica": "Segredo para 2 adultos: chegue 1h a 1h15 antes da abertura (07:45–08:30; portões costumam abrir 15 a 30 min antes das 9h) com os 2 ingressos escaneados na mesma conta do app oficial. Enchanted Tale of Beauty and the Beast oferece Single Rider oficial (desde jan/2026): tente Single Rider primeiro (indo em carrinhos/fileiras separados) e use DPA (Beauty & the Beast subiu para ¥ 2.500/pessoa; orçamento ajustado p/ ¥ 13.000) como plano B, pois o Single Rider fecha temporariamente em picos de lotação (ou guarde o DPA para The Happy Ride with Baymax). Regra do Priority Pass (grátis): novo passe a cada 2 horas ou assim que usar o atual (ative alarme). Use tênis amaciado + Compeed preventivo, almoce antes das 12h via Mobile Order e leve power bank na mochila.",
  "notaExcel": "Ingresso sujeito a reajuste até 2027.",
  "koyo": null,
  "tag": null,
  "food": 5500,
  "transp": 1200,
  "ingressos": 13000,
  "hotelYen": 10000,
  "compras": 0,
  "dinheiro": 3500,
  "reservas": [
   {
    "item": "Ingresso Tokyo Disneyland (26/10/2027)",
    "canal": "Tokyo Disney Resort",
    "url": "https://www.tokyodisneyresort.jp/en/ticket/",
    "prazo": "Abre 26/08/2027 às 14:00 JST (02:00 BRT) — 2 meses antes",
    "urgencia": "critica",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "06:30",
    "a": "Café konbini + snacks/água e ingressos escaneados no app oficial",
    "como": "Deixe os dois ingressos já escaneados na mesma conta do app Tokyo Disney Resort. Compre onigiri, sanduíches, barrinhas e isotônico (Pocari Sweat/Aquarius) no konbini ao lado do hotel em Ginza. Use tênis já amaciado + Compeed preventivo.",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   },
   {
    "h": "07:45",
    "a": "Chegada na fila da catraca (07:45–08:30 · 1h a 1h15 antes da abertura)",
    "como": "Saindo de Ginza, o caminho mais rápido e sem baldeação longa é caminhar 3 min até Ginza-itchome, pegar a Metrô Yurakucho Line até Shin-Kiba (~11 min) e pegar 1 parada na JR Keiyo Line até Maihama (~6 min, South Exit). Alternativa: ir até Tokyo Station (12 min a pé / 1 parada Marunouchi) + JR Keiyo Line (~15 min). Chegue entre 07:45 e 08:30.",
    "mapNome": "Tokyo Disneyland",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Tokyo+Disneyland+Maihama+Chiba",
    "coords": [
     35.6329,
     139.8804
    ]
   },
   {
    "h": "08:45",
    "a": "Entrada: App (Priority Pass + Single Rider / DPA plano B) + Rope Drop Pooh's Hunny Hunt",
    "como": "Assim que passar a catraca: 1) pegue 40th Anniversary Priority Pass (grátis) para Monsters, Inc. ou Haunted Mansion (alarme de 2h); 2) caminhe rápido direto para Pooh's Hunny Hunt (Fantasyland); 3) confira no app a fila Single Rider de Enchanted Tale of Beauty and the Beast (desde jan/2026) — tente Single Rider primeiro e use DPA (¥ 2.500/pessoa em Beauty & the Beast) apenas como plano B se o Single Rider estiver fechado ou acima de 70 min (ou reserve o DPA preventivo para Baymax).",
    "mapNome": "Pooh's Hunny Hunt (Tokyo Disneyland)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Poohs+Hunny+Hunt+Tokyo+Disneyland",
    "coords": [
     35.6355,
     139.881
    ]
   },
   {
    "h": "09:30",
    "a": "Enchanted Tale of Beauty and the Beast (Single Rider) + Montanhas-russas (09:30–11:30)",
    "como": "Vá a Enchanted Tale of Beauty and the Beast pela fila Single Rider oficial (corta boa parte da espera indo em assentos separados — use DPA (¥ 2.500/pessoa) como plano B — atenção: o Single Rider fecha temporariamente em picos de lotação). Na sequência, encaixe Splash Mountain (também com Single Rider eventual) ou Big Thunder Mountain usando o próximo Priority Pass (~10:45).",
    "mapNome": "Enchanted Tale of Beauty and the Beast",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Enchanted+Tale+of+Beauty+and+the+Beast+Tokyo+Disneyland",
    "coords": [
     35.6363,
     139.8825
    ]
   },
   {
    "h": "11:30",
    "a": "Almoço antecipado (Mobile Order) + Atrações rápidas (11:30–13:30)",
    "como": "Almoce antes das 12h usando Mobile Order no app (ex.: Hungry Bear Restaurant) para fugir dos restaurantes lotados. Na sequência, aproveite Pirates of the Caribbean e Star Tours: The Adventures Continue (filas andam rápido).",
    "mapNome": "Hungry Bear Restaurant (Disneyland)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Hungry+Bear+Restaurant+Tokyo+Disneyland",
    "coords": [
     35.6335,
     139.8772
    ]
   },
   {
    "h": "14:00",
    "a": "Parada da tarde + The Happy Ride with Baymax (14:00–17:30)",
    "como": "Durante a parada da tarde, as filas caem. Tente The Happy Ride with Baymax (ou compre DPA ~¥ 1.500–2.000/pessoa se estiver acima de 70 min) e use seus Priority Passes restantes.",
    "mapNome": "The Happy Ride with Baymax",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=The+Happy+Ride+with+Baymax+Tokyo+Disneyland",
    "coords": [
     35.6338,
     139.8834
    ]
   },
   {
    "h": "18:00",
    "a": "Shows noturnos, repetições (18:00–21:00) e retorno a Ginza",
    "como": "Assista à parada elétrica (Tokyo Disneyland Electrical Parade Dreamlights) e aproveite o final da noite para repetir atrações em Fantasyland ou Tomorrowland com filas reduzidas. Retorne via Maihama → Shin-Kiba (Yurakucho Line → Ginza-itchome) ou Tokyo Station → Ginza.",
    "mapNome": "Estação Maihama",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Maihama+Station+Chiba",
    "coords": [
     35.6361,
     139.8837
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Tokyo Disneyland",
    "url": "https://www.google.com/maps/search/?api=1&query=Tokyo+Disneyland+Maihama+Chiba"
   }
  ],
  "plataforma": "JR Keiyo → Maihama",
  "saidaEstacao": "Maihama: South Exit (saída principal integrada ao acesso da Tokyo Disneyland).",
  "stationBanner": {
   "saida": "Maihama Station: South Exit (saída única integrada ao acesso da Tokyo Disneyland)",
   "lockers": "Coin Lockers na saída da Estação Maihama e logo fora do portão do parque (caso leve mochila extra)",
   "trem": "Yurakucho Line (Ginza-itchome → Shin-Kiba, ~11 min) + JR Keiyo → Maihama (~6 min) — ou via Tokyo Station"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini (Ginza)",
    "detalhe": "Comer rápido e levar lanches extras na mochila para economizar tempo e dinheiro.",
    "horario": "06:30",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Hungry Bear Restaurant (Westernland)",
    "detalhe": "Curry japonês com katsu; bom volume e serviço rápido (~¥ 1.200–1.800 (referência)).",
    "horario": "10:30–20:00 (confirmar horário local)",
    "pagamento": "Cartão / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Hungry+Bear+Restaurant+Tokyo+Disneyland"
   },
   {
    "turno": "Jantar",
    "local": "Parque ou Ikspiari (Maihama) / Ginza",
    "detalhe": "Se cansar, coma no Ikspiari ao lado da estação Maihama antes de pegar o trem de volta.",
    "horario": "18:00–21:00",
    "pagamento": "Cartão / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Ikspiari+Maihama+Chiba"
   }
  ],
  "rotaGuia": "Saindo de Ginza, a rota via Ginza-itchome (Yurakucho Line → Shin-Kiba) + JR Keiyo até Maihama evita a longa caminhada subterrânea da Tokyo Station; você também pode ir direto pela Tokyo Station na Keiyo Line. Confirme plataforma e horário no dia."
 },
 {
  "dia": 4,
  "base": "Tóquio",
  "foco": "Asakusa + Akihabara (Anime/Games)",
  "risco": "baixo",
  "hotel": "Sotetsu Fresa Inn Ginza-Sanchome",
  "hotelEnd": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061",
  "transporte": "Metrô Ginza Line DIRETO (Ginza → Asakusa, ~15 min) ou Toei Asakusa Line (Higashi-Ginza → Asakusa, ~12 min) · Ginza Line (Asakusa → Suehirocho/Akihabara) · retorno direto Ginza Line (Suehirocho → Ginza, ~8 min)",
  "horarios": "Café 07:30 · Almoço 11:30 · Jantar 18:30",
  "atrHorarios": "Senso-ji: pátio 24h / salão principal 06:00–17:00 · Akihabara: 11:00–20:00",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço: Ichiran Ramen · Jantar: livre",
  "pagamento": "Ichiran: máquina. Akihabara: cartão (devolução de imposto após confirmação alfandegária na saída; processo e pagamento conforme a loja).",
  "passes": "Suica.",
  "planoB": "Se chover: Senso-ji rápido + lojas cobertas em Akihabara.",
  "cortar": "Cafés temáticos demorados.",
  "manter": "Senso-ji cedo + Mandarake / AmiAmi / eletrônicos.",
  "dica": "De Ginza/Higashi-Ginza você chega em Asakusa em ~12–15 min sem nenhuma baldeação! Senso-ji às 08:30 evita excursões; depois siga pela Linha Ginza direto para Akihabara (11:00). Para compras tax-free na Don Quijote sem fila no balcão, prefira início da manhã ou madrugada. Em restaurantes concorridos de Tóquio (Midori Sushi Nihonbashi e Tobiushi Iidabashi), chegue 20–30 min antes de abrir para senha. Regra Tax-Free (01/11/2026+): mínimo ¥ 5.000 (sem imposto) por loja/dia, recibo único, separe consumo no Japão e guarde embalagens originais até KIX. Compras D4: Akihabara (Mandarake / AmiAmi).",
  "notaExcel": null,
  "koyo": null,
  "tag": null,
  "food": 4500,
  "transp": 1000,
  "ingressos": 0,
  "hotelYen": 10000,
  "compras": 15000,
  "dinheiro": 2000,
  "reservas": [],
  "cron": [
   {
    "h": "07:30",
    "a": "Café em konbini ou padaria local",
    "como": "Sair por volta das 08:05 para chegar a Asakusa antes das excursões das 09:30.",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   },
   {
    "h": "08:30",
    "a": "Metrô Ginza Line / Toei Asakusa DIRETO → Senso-ji cedo",
    "como": "A 2–3 min do hotel, pegue a Metrô Ginza Line em Ginza (~15 min) ou Toei Asakusa Line em Higashi-Ginza (~12 min) DIRETO até Asakusa, sem baldeação! Use a Saída 1 (Ginza Line, elevador/escada perto do portão Kaminarimon; pátio aberto 24h; salão principal 06:00–17:00).",
    "mapNome": "Senso-ji (Asakusa)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Senso-ji+Asakusa+Tokyo",
    "coords": [
     35.7148,
     139.7967
    ]
   },
   {
    "h": "10:00",
    "a": "Rua Nakamise e arredores de Asakusa",
    "como": "Caminhe pela Nakamise-dori conforme as lojas abrem (~09:30–10:00). Lembrete: não coma andando; pare ao lado da barraca para consumir.",
    "mapNome": "Nakamise-dori (Asakusa)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Nakamise+Shopping+Street+Asakusa+Tokyo",
    "coords": [
     35.7126,
     139.7964
    ]
   },
   {
    "h": "11:30",
    "a": "Almoço: Ichiran Ramen (ou Midori Sushi / Tobiushi)",
    "como": "Vá cedo (11:30) para evitar fila na máquina de bilhetes do Ichiran. Alternativa da sua lista: Midori Sushi Nihonbashi (direto pela Ginza Line até Nihombashi, ~12 min; pegar senha 20 min antes de abrir).",
    "mapNome": "Ichiran Ramen Asakusa / Ueno",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Ichiran+Ramen+Asakusa+Tokyo",
    "coords": [
     35.7115,
     139.7955
    ]
   },
   {
    "h": "14:00",
    "a": "Metrô Ginza Line → Akihabara (Mandarake / AmiAmi / BicCamera)",
    "como": "Pegue Metrô Ginza Line de Asakusa até Suehirocho (~7 min, já sai na ponta norte de Akihabara) ou até Ueno + JR Yamanote (1 parada) até Akihabara Electric Town Exit. Lojas operam ~11:00–20:00 (referência).",
    "mapNome": "Mandarake Complex Akihabara",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Mandarake+Complex+Akihabara+Tokyo",
    "coords": [
     35.7002,
     139.7706
    ]
   },
   {
    "h": "18:30",
    "a": "Jantar em Tóquio e retorno direto Metrô Ginza Line → Ginza",
    "como": "Retorne direto pela Metrô Ginza Line (Suehirocho → Ginza, ~8 min) para jantar perto do hotel ou jante em Akihabara (ex.: Gyukatsu Ichi Ni San / ramen local). Atenção: ir ao Tobiushi Iidabashi exige desvio para oeste e o jantar lá (~¥ 8.000/pessoa) excede a verba diária de ¥ 4.500 — use só se ajustar a verba.",
    "mapNome": "Tobiushi Iidabashi (Wagyu)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Tobiushi+Iidabashi+Tokyo",
    "coords": [
     35.7008,
     139.7448
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Senso-ji (Asakusa)",
    "url": "https://www.google.com/maps/search/?api=1&query=Senso-ji+Asakusa+Tokyo"
   },
   {
    "nome": "Ichiran Ramen",
    "url": "https://www.google.com/maps/search/?api=1&query=Ichiran+Ramen+Tokyo"
   },
   {
    "nome": "Mandarake Complex Akihabara",
    "url": "https://www.google.com/maps/search/?api=1&query=Mandarake+Complex+Akihabara+Tokyo"
   },
   {
    "nome": "BicCamera AKIBA",
    "url": "https://www.google.com/maps/search/?api=1&query=BicCamera+AKIBA+4-1-1+Sotokanda+Chiyoda+Tokyo"
   },
   {
    "nome": "Midori Sushi Nihonbashi (Tóquio)",
    "url": "https://www.google.com/maps/search/?api=1&query=Midori+Sushi+Nihonbashi+Tokyo"
   },
   {
    "nome": "Tobiushi Iidabashi (Wagyu — Tóquio)",
    "url": "https://www.google.com/maps/search/?api=1&query=Tobiushi+Iidabashi+Tokyo"
   }
  ],
  "plataforma": "Metrô Linha Ginza",
  "saidaEstacao": "Asakusa: Saída 1 (Ginza Line, perto do Kaminarimon) · Akihabara: Electric Town Exit.",
  "stationBanner": {
   "saida": "Asakusa: Saída 1 (Ginza Line — 2 min do Kaminarimon) · Akihabara: Electric Town Exit",
   "lockers": "Coin Lockers na Estação Akihabara (Electric Town Exit) para guardar compras antes de jantar",
   "trem": "Ginza / Higashi-Ginza → Asakusa direto (~12–15 min); Ginza Line → Suehirocho/Akihabara; retorno direto → Ginza (~8 min)"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (hotéis sem café incluso)",
    "detalhe": "Café leve antes de pegar o metrô às 08:05.",
    "horario": "07:30",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Ichiran Ramen (ou Midori Sushi Nihonbashi)",
    "detalhe": "Ichiran: pedido na máquina de tickets (~¥ 1.000–1.500). Midori Sushi: pegar senha AirWAIT antes de abrir.",
    "horario": "11:00–22:00 (confirmar horário local)",
    "pagamento": "Dinheiro / Cartão",
    "url": "https://www.google.com/maps/search/?api=1&query=Ichiran+Ramen+Asakusa+Tokyo"
   },
   {
    "turno": "Jantar",
    "local": "Ginza / Akihabara (ou Tobiushi Iidabashi c/ verba extra)",
    "detalhe": "Retorno direto pela Ginza Line para jantar em Ginza dentro da verba (¥ 4.500). Tobiushi Iidabashi exige desvio e custa ~¥ 8.000/pessoa no jantar (conferir reserva).",
    "horario": "17:00–23:00 (confirmar horário local)",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Tobiushi+Iidabashi+Tokyo"
   }
  ],
  "rotaGuia": "De Ginza/Higashi-Ginza há metrô direto até Asakusa; depois siga de Ginza Line até Suehirocho (Akihabara) e volte direto pela mesma linha até Ginza."
 },
 {
  "dia": 5,
  "base": "Tóquio",
  "foco": "Tokyo DisneySea",
  "risco": "medio",
  "hotel": "Sotetsu Fresa Inn Ginza-Sanchome",
  "hotelEnd": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061",
  "transporte": "Metrô Yurakucho (Ginza-itchome → Shin-Kiba) + JR Keiyo até Maihama (ou Tokyo Station → Maihama) + Disney Resort Line (monotrilho) até Tokyo DisneySea",
  "horarios": "Catraca 07:30–08:30 · Entrada 08:45 · Almoço 12:00 · Show 18:30–21:00",
  "atrHorarios": "DisneySea: 09:00–21:00 (portões costumam abrir 15–30 min antes)",
  "refeicoes": "Café: konbini · Almoço: Mobile Order Fantasy Springs (Snuggly Duckling / Royal Banquet) · Jantar: parque/retorno",
  "pagamento": "Cartão + Suica.",
  "passes": "IC card.",
  "planoB": "Focar atrações exclusivas logo cedo.",
  "cortar": "Compras demoradas no fim da tarde.",
  "manter": "Entrada cedo + planejar acesso a Fantasy Springs (Premier Access ou Standby Pass logo ao entrar).",
  "dica": "Segredo para 2 adultos: chegue entre 07:30 e 08:30 (a fila de entrada do DisneySea costuma ser mais lenta que a da Disneyland). Não é necessário passe para entrar na área de Fantasy Springs. As 4 atrações com Single Rider oficial são: Anna and Elsa's Frozen Journey, Peter Pan's Never Land Adventure, Indiana Jones Adventure e Raging Spirits (pergunte ao funcionário na entrada e tope ir em assentos separados). Reserve DPA (Frozen e Soaring: ¥ 2.500; Journey: ¥ 2.000; orçamento ajustado p/ ¥ 14.500 cobrindo ingresso + 2 DPAs) para Rapunzel's Lantern Festival, Soaring: Fantastic Flight, Tower of Terror ou Toy Story Mania!. Emita Priority Pass (grátis) a cada 2h ou ao usar o atual. Use Mobile Order em Fantasy Springs (Snuggly Duckling / Royal Banquet of Arendelle) e leve power bank. Alerta Single Rider: Indiana Jones (reaberto nov/2026 com DPA ¥ 1.500) pode operar sem Single Rider em períodos cheios, e as demais filas Single Rider fecham temporariamente em picos de lotação.",
  "notaExcel": null,
  "koyo": null,
  "tag": null,
  "food": 5500,
  "transp": 1200,
  "ingressos": 14500,
  "hotelYen": 10000,
  "compras": 0,
  "dinheiro": 3500,
  "reservas": [
   {
    "item": "Ingresso Tokyo DisneySea (28/10/2027)",
    "canal": "Tokyo Disney Resort",
    "url": "https://www.tokyodisneyresort.jp/en/ticket/",
    "prazo": "Abre 28/08/2027 às 14:00 JST (02:00 BRT) — 2 meses antes",
    "urgencia": "critica",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "06:30",
    "a": "Café konbini + snacks, Compeed preventivo e ingressos no app",
    "como": "Deixe os 2 ingressos escaneados na mesma conta do app Tokyo Disney Resort. Leve power bank, água/isotônico, snacks do konbini e tênis já amaciado.",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   },
   {
    "h": "07:30",
    "a": "Chegada antecipada na catraca do DisneySea (07:30–08:30)",
    "como": "De Ginza-itchome (3 min do hotel), pegue Yurakucho Line → Shin-Kiba (~11 min) + JR Keiyo Line → Maihama (~6 min) — ou vá via Tokyo Station → Maihama — e embarque no monotrilho Disney Resort Line até Tokyo DisneySea. A fila de entrada do DisneySea é mais lenta que a da Disneyland — chegue entre 07:30 e 08:30.",
    "mapNome": "Tokyo DisneySea",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Tokyo+DisneySea+Maihama+Chiba",
    "coords": [
     35.6267,
     139.8851
    ]
   },
   {
    "h": "08:45",
    "a": "Entrada: App (DPA Rapunzel / Soaring + Priority Pass) + Rope Drop Journey",
    "como": "Assim que passar a catraca: 1) compre DPA (¥ 2.000–¥ 2.500/pessoa; orçamento ¥ 14.500 cobre ingresso + 2 DPAs) para Rapunzel's Lantern Festival (grande atração de Fantasy Springs sem Single Rider) ou Soaring: Fantastic Flight; 2) pegue Priority Pass (grátis) para 20,000 Leagues Under the Sea; 3) caminhe direto para Journey to the Center of the Earth. (Lembrete: Frozen e Peter Pan oferecem Single Rider oficial!)",
    "mapNome": "Journey to the Center of the Earth (DisneySea)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Journey+to+the+Center+of+the+Earth+Tokyo+DisneySea",
    "coords": [
     35.6258,
     139.8855
    ]
   },
   {
    "h": "09:45",
    "a": "Fantasy Springs: Single Rider Frozen & Peter Pan + DPA Rapunzel (09:45–12:00)",
    "como": "Siga para Fantasy Springs (acesso livre à área). Faça Anna and Elsa's Frozen Journey e Peter Pan's Never Land Adventure pela fila Single Rider oficial (pergunte ao funcionário na entrada) e encaixe Rapunzel's Lantern Festival na sua janela do DPA.",
    "mapNome": "Fantasy Springs (Tokyo DisneySea)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Fantasy+Springs+Tokyo+DisneySea",
    "coords": [
     35.6238,
     139.8778
    ]
   },
   {
    "h": "12:00",
    "a": "Almoço Mobile Order + Lost River Delta Single Rider (12:00–14:00)",
    "como": "Peça comida pelo Mobile Order em Fantasy Springs (Snuggly Duckling ou Royal Banquet of Arendelle) para não pegar fila. Na saída, siga para Lost River Delta e faça Indiana Jones Adventure e Raging Spirits também via Single Rider oficial (junto com Frozen e Peter Pan, são as 4 atrações com Single Rider do parque). Atenção: Indiana Jones (reaberto nov/2026 com DPA ¥ 1.500) pode operar sem Single Rider em períodos cheios.",
    "mapNome": "Indiana Jones Adventure (DisneySea)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Indiana+Jones+Adventure+Tokyo+DisneySea",
    "coords": [
     35.6249,
     139.8814
    ]
   },
   {
    "h": "14:30",
    "a": "American Waterfront: Tower of Terror + Toy Story Mania! (14:30–18:00)",
    "como": "Vá para a frente do parque (American Waterfront). Compre um segundo DPA (~¥ 2.000–¥ 2.500/pessoa) para Tower of Terror ou Toy Story Mania! (as filas passam de 90 min à tarde) e faça a outra no fim do dia.",
    "mapNome": "Tower of Terror (Tokyo DisneySea)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Tower+of+Terror+Tokyo+DisneySea",
    "coords": [
     35.626,
     139.8891
    ]
   },
   {
    "h": "18:30",
    "a": "Show noturno Believe! Sea of Dreams + queda das filas (18:30–21:00)",
    "como": "Garanta lugar para o show noturno Believe! Sea of Dreams no porto central (Mediterranean Harbor) ou aproveite a queda brusca das filas nas últimas 1h30 de parque antes de voltar a Ginza (via Shin-Kiba → Ginza-itchome ou Tokyo Station).",
    "mapNome": "Mediterranean Harbor (Tokyo DisneySea)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Mediterranean+Harbor+Tokyo+DisneySea",
    "coords": [
     35.6272,
     139.8866
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Tokyo DisneySea",
    "url": "https://www.google.com/maps/search/?api=1&query=Tokyo+DisneySea+Maihama+Chiba"
   }
  ],
  "plataforma": "JR Keiyo + Resort Line",
  "saidaEstacao": "Maihama → estação Resort Gateway (monotrilho Disney Resort Line até Tokyo DisneySea Station).",
  "stationBanner": {
   "saida": "Maihama → estação Resort Gateway (monotrilho Disney Resort Line até Tokyo DisneySea Station)",
   "lockers": "Coin Lockers na Estação Maihama ou na entrada do DisneySea (passar Suica)",
   "trem": "Yurakucho (Ginza-itchome → Shin-Kiba) + JR Keiyo (→ Maihama) + Monotrilho Disney Resort Line (~10 min) — ou via Tokyo Station"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini (Ginza)",
    "detalhe": "Onigiri, pão e bebida isotônica antes de embarcar.",
    "horario": "06:30",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Snuggly Duckling / Royal Banquet of Arendelle (Mobile Order em Fantasy Springs)",
    "detalhe": "Burgers temáticos (Snuggly Duckling) ou refeições quentes (Royal Banquet) via Mobile Order no app para evitar filas (~¥ 1.400–2.500 (referência)).",
    "horario": "10:30–20:00 (confirmar horário local)",
    "pagamento": "Cartão / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Fantasy+Springs+Tokyo+DisneySea"
   },
   {
    "turno": "Jantar",
    "local": "Parque ou Ginza na volta",
    "detalhe": "Refeição rápida sem estender compras para descansar antes de Hakone.",
    "horario": "18:00–20:30",
    "pagamento": "Cartão / IC card",
    "url": ""
   }
  ],
  "rotaGuia": "Vá via Ginza-itchome (Yurakucho Line → Shin-Kiba) + JR Keiyo ou via Tokyo Station até Maihama e use a Disney Resort Line até DisneySea."
 },
 {
  "dia": 6,
  "base": "Tóquio",
  "foco": "Bloco Clima D6–D9 · Hakone (padrão sex 29/10)",
  "risco": "medio",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Ginza-Sanchome",
  "hotelEnd": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061",
  "transporte": "Metrô Marunouchi (Ginza → Shinjuku, ~16 min) + Odakyu Line (Shinjuku → Odawara/Hakone-Yumoto) [ou JR Tokaido de Shimbashi/Tokyo → Odawara] + rota circular: Tozan Railway → Cable Car → Ropeway (Owakudani) → Lago Ashi Cruise",
  "horarios": "Saída 07:00 · Rota circular 09:30–16:30 · Retorno Tóquio ~19:00",
  "atrHorarios": "Owakudani: 09:00–16:20 · Hakone Ropeway: 09:00–16:15 · Lago Ashi: 09:30–16:30",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço: Hakone · Jantar: Tóquio",
  "pagamento": "Hakone Freepass / IC card + dinheiro para extras.",
  "passes": "Hakone Freepass (a partir de ¥ 7.100 de Shinjuku ou opção a partir de Odawara se for via JR Tokaido) (preço atual de referência; sujeito a alteração).",
  "planoB": "Bloco flutuante D6–D9 (29/10–01/11 · decidir pela previsão 48h antes): Dia mais limpo → Kawaguchiko + Chureito Pagoda; Dia bom/parcialmente nublado (evitar sáb se possível) → Hakone; Dia nublado → Kamakura; Dia chuvoso → Respiro + Lavanderia + Sakazen (3L–5L). Se fechar em Hakone ou Owakudani fechar por gás vulcânico: trocar este dia por Kamakura/Respiro (48h antes) ou ficar em Lago Ashi + Hakone Shrine + banho termal.",
  "cortar": "Museus longos.",
  "manter": "Rota circular essencial e retorno tranquilo a Tóquio.",
  "dica": "Bloco flutuante D6–D9 (29/10–01/11 · decidir pela previsão 48h antes): Dia mais limpo → Kawaguchiko + Chureito Pagoda; Dia bom/parcialmente nublado (evitar sáb se possível) → Hakone; Dia nublado → Kamakura; Dia chuvoso → Respiro + Lavanderia + Sakazen (3L–5L). Na posição padrão (sex 29/10), evita o pico de sábado no Ropeway e Lago Ashi. Sexta-feira (29/10) evita o pico de sábado no Ropeway, Lago Ashi e ônibus para Odawara! Saia às 07:00 de Ginza (Metrô Marunouchi até Shinjuku Odakyu West Exit p/ Hakone Freepass ~¥ 7.100, ou JR Tokaido de Shimbashi/Tokyo até Odawara comprando o Freepass local). Siga a rota circular em sentido único sem voltar pelo mesmo caminho. Pôr do sol cedo (~16:45). Baixe o mapa offline de Hakone no Google Maps e leve power bank carregado na mochila. Custo: orçamento de transporte ajustado para ¥ 8.700 (Freepass ¥ 7.100 de Shinjuku + metrô + folga p/ 1 trecho de Romancecar ¥ 1.200). A alternativa via JR Tokaido + Freepass de Odawara custa ~¥ 9.040 (¥ 1.520 mais cara que via Shinjuku). Atenção: Ropeway fecha às 16:15 e Owakudani às 16:20.",
  "notaExcel": null,
  "koyo": "Início do momiji em Hakone.",
  "food": 4500,
  "transp": 8700,
  "ingressos": 0,
  "hotelYen": 10000,
  "compras": 0,
  "dinheiro": 4000,
  "reservas": [
   {
    "item": "Hakone Freepass (2 dias ~¥ 7.100) ou Fuji Hakone Pass",
    "canal": "Odakyu",
    "url": "https://www.odakyu.jp/english/passes/hakone/",
    "prazo": "Véspera ou manhã do dia escolhido no bloco D6–D9 (flexível por clima)",
    "urgencia": "media",
    "status": "A validar"
   }
  ],
  "cron": [
   {
    "h": "07:00",
    "a": "Saída de Ginza → Shinjuku / Odawara rumo a Hakone",
    "como": "Pegue o Metrô Marunouchi Line de Ginza até Shinjuku (~16 min), vá à Odakyu West Exit para retirar/ativar o Hakone Freepass (~¥ 7.100) e embarque rumo a Odawara / Hakone-Yumoto (~85–110 min). Alternativa perto de Ginza: JR Tokaido Line direto de Shimbashi/Tokyo até Odawara + Hakone Freepass local.",
    "mapNome": "Odakyu Shinjuku Station",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Odakyu+Shinjuku+Station+Tokyo",
    "coords": [
     35.6897,
     139.6995
    ]
   },
   {
    "h": "09:30",
    "a": "Rota circular: Tozan Railway → Cable Car → Ropeway (Owakudani)",
    "como": "Em Hakone-Yumoto, suba no trem de montanha Tozan até Gora (~40 min), depois Cable Car até Sounzan (~10 min) e teleférico Ropeway até Owakudani (09:00–16:20; Ropeway até 16:15) — tudo coberto pelo Hakone Freepass.",
    "mapNome": "Owakudani (Hakone)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Owakudani+Hakone+Kanagawa",
    "coords": [
     35.2425,
     139.0195
    ]
   },
   {
    "h": "12:30",
    "a": "Almoço em Hakone (Owakudani / Togendai / Moto-Hakone)",
    "como": "Prove o ovo preto cozido nas águas termais de Owakudani e almoce em Togendai ou Moto-Hakone antes da fila do barco.",
    "mapNome": "Togendai Station (Lago Ashi)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Togendai+Station+Hakone",
    "coords": [
     35.2389,
     138.9943
    ]
   },
   {
    "h": "14:30",
    "a": "Lago Ashi Cruise (Barco Pirata) + Hakone Shrine",
    "como": "Desça de Ropeway até Togendai e pegue o barco turístico no Lago Ashi (09:30–16:30 (referência), coberto pelo passe) até Moto-Hakone-ko; caminhe ~10 min até o torii na água do Hakone Shrine.",
    "mapNome": "Lago Ashi & Hakone Shrine",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Hakone+Shrine+Lake+Ashi",
    "coords": [
     35.2046,
     139.0256
    ]
   },
   {
    "h": "17:00",
    "a": "Ônibus Hakone Tozan → Odawara + retorno → Ginza",
    "como": "De Moto-Hakone-ko, pegue o ônibus direto Hakone Tozan (coberto pelo Freepass, ~50 min) até Odawara Station e retorne pela Odakyu até Shinjuku (+ Marunouchi → Ginza) ou direto pela JR Tokaido até Shimbashi/Tokyo (~19:00).",
    "mapNome": "Estação Odawara",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Odawara+Station+Kanagawa",
    "coords": [
     35.2562,
     139.1558
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Owakudani (Hakone)",
    "url": "https://www.google.com/maps/search/?api=1&query=Owakudani+Hakone+Kanagawa"
   },
   {
    "nome": "Lago Ashi & Hakone Shrine",
    "url": "https://www.google.com/maps/search/?api=1&query=Hakone+Shrine+Lake+Ashi"
   }
  ],
  "plataforma": "Odakyu → Hakone",
  "saidaEstacao": "Shinjuku: Odakyu West Exit (balcão Odakyu Sightseeing Service Center p/ Hakone Freepass) ou Odawara Station (se for via JR Tokaido de Shimbashi/Tokyo).",
  "stationBanner": {
   "saida": "Shinjuku: Odakyu West Exit (Freepass) ou Odawara Station (via JR Tokaido de Shimbashi/Tokyo)",
   "lockers": "Coin Lockers na Estação Odawara e Hakone-Yumoto (caso leve mochila extra)",
   "trem": "Marunouchi (Ginza → Shinjuku) + Odakyu Line → Odawara/Hakone-Yumoto + Tozan Train → Cable Car → Ropeway → Barco Ashi"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini em Ginza / Shinjuku (antes das 07:00)",
    "detalhe": "Comer no trem Odakyu rumo a Odawara.",
    "horario": "06:45",
    "pagamento": "Suica",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Owakudani / Togendai / Moto-Hakone",
    "detalhe": "Curry / soba local + ovo preto de Owakudani (~¥ 1.200–2.000 (referência)).",
    "horario": "12:00–14:00 (confirmar horário local)",
    "pagamento": "Dinheiro / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Owakudani+Hakone+Kanagawa"
   },
   {
    "turno": "Jantar",
    "local": "Ginza (retorno ~19:00)",
    "detalhe": "Jantar leve perto do hotel antes de Kamakura amanhã.",
    "horario": "19:30",
    "pagamento": "Cartão / Dinheiro",
    "url": ""
   }
  ],
  "rotaGuia": "Siga a rota circular na ordem indicada: trem Tozan → cable car → ropeway → barco no Lago Ashi → ônibus de volta. Clima ou manutenção podem interromper trechos; confira avisos de Hakone antes de sair."
 },
 {
  "dia": 7,
  "base": "Tóquio",
  "foco": "Bloco Clima D6–D9 · Kamakura (padrão sáb 30/10)",
  "risco": "baixo",
  "hotel": "Sotetsu Fresa Inn Ginza-Sanchome",
  "hotelEnd": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061",
  "transporte": "JR Yokosuka Line (direto Tokyo Station / Shimbashi → Kamakura, ~55 min, sem baldeação) + trem local Enoden até Hase (~5 min)",
  "horarios": "Café 07:30 · Saída 08:00 · Chegada Hase ~09:15 · Almoço 12:30 · Retorno 18:30",
  "atrHorarios": "Grande Buda: 08:00–17:30 · Hase-dera: 08:00–17:00",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço: Shirasu-don · Jantar: livre",
  "pagamento": "Templos: dinheiro. JR: Suica.",
  "passes": "IC card / Enoden Day Pass se fizer 3+ trechos.",
  "planoB": "Bloco flutuante D6–D9 (29/10–01/11 · decidir pela previsão 48h antes): Dia mais limpo → Kawaguchiko + Chureito Pagoda; Dia bom/parcialmente nublado (evitar sáb se possível) → Hakone; Dia nublado → Kamakura; Dia chuvoso → Respiro + Lavanderia + Sakazen (3L–5L). Se chover no dia escolhido: Grande Buda + Hase-dera (cortar Enoshima) ou inverter com Respiro/Sakazen.",
  "cortar": "Enoshima se houver fadiga.",
  "manter": "Grande Buda e Hase-dera.",
  "dica": "Bloco flutuante D6–D9 (29/10–01/11 · decidir pela previsão 48h antes): Dia mais limpo → Kawaguchiko + Chureito Pagoda; Dia bom/parcialmente nublado (evitar sáb se possível) → Hakone; Dia nublado → Kamakura; Dia chuvoso → Respiro + Lavanderia + Sakazen (3L–5L). Kamakura funciona bem mesmo em dia nublado ou sábado chegando ~08:30–09:00. Sábado (30/10): Kamakura absorve bem o movimento chegando por volta das 08:30–09:00! Usar Compeed preventivo pela manhã. Saindo de Ginza, vá a pé (~12 min) até Tokyo Station ou Shimbashi (1 parada Ginza Line) e pegue a JR Yokosuka Line DIRETO até Kamakura (~55 min, sem baldeação); de lá pegue o trem histórico Enoden até a estação Hase para o Grande Buda e Hase-dera.",
  "notaExcel": null,
  "koyo": null,
  "tag": null,
  "food": 4500,
  "transp": 2000,
  "ingressos": 1000,
  "hotelYen": 10000,
  "compras": 0,
  "dinheiro": 4000,
  "reservas": [],
  "cron": [
   {
    "h": "07:30",
    "a": "Café em konbini + Compeed preventivo",
    "como": "Dia de caminhada moderada em templos e ladeiras leves; prepare moedas de ¥ 100 para entradas dos templos.",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   },
   {
    "h": "08:00",
    "a": "JR Yokosuka Line (direto Shimbashi/Tokyo → Kamakura) + Enoden → Hase",
    "como": "De Ginza, vá até Shimbashi (1 parada Ginza Line ou 12 min a pé) ou Tokyo Station e pegue a JR Yokosuka Line (direta ~55 min, aceita Suica) até Kamakura. Troque para o trem local Enoden (aceita Suica) por 3 paradas (~5 min) até Hase.",
    "mapNome": "Estação Hase (Kamakura)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Hase+Station+Kamakura+Kanagawa",
    "coords": [
     35.3114,
     139.5359
    ]
   },
   {
    "h": "09:30",
    "a": "Kotoku-in (Grande Buda de Kamakura)",
    "como": "Caminhe ~7 min da estação Hase até o Kotoku-in (aberto 08:00–17:30 (referência); ingresso ~¥ 300 em dinheiro).",
    "mapNome": "Kotoku-in (Grande Buda de Kamakura)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kotoku-in+Great+Buddha+Kamakura",
    "coords": [
     35.3167,
     139.5357
    ]
   },
   {
    "h": "11:00",
    "a": "Templo Hase-dera",
    "como": "Apenas ~5 min a pé descendo de volta rumo à estação Hase (aberto 08:00–17:00 (referência); ingresso ~¥ 400 em dinheiro).",
    "mapNome": "Hase-dera (Kamakura)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Hase-dera+Kamakura",
    "coords": [
     35.3125,
     139.5329
    ]
   },
   {
    "h": "12:30",
    "a": "Almoço: Shirasu-don (tigela típica de Kamakura)",
    "como": "Restaurantes locais entre Hase-dera e a estação Hase/Kamakura servem shirasu-don (~¥ 1.200–1.800 (referência)).",
    "mapNome": "Restaurantes Hase / Kamakura",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Shirasu+don+Hase+Kamakura",
    "coords": [
     35.3132,
     139.5349
    ]
   },
   {
    "h": "14:30",
    "a": "Enoshima (opcional — continuar na linha Enoden)",
    "como": "Se estiver com boa energia, pegue o Enoden de Hase até Enoshima (~20 min) e caminhe até a ilha; se cansar, volte direto de Kamakura para Tóquio.",
    "mapNome": "Enoshima",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Enoshima+Fujisawa+Kanagawa",
    "coords": [
     35.2997,
     139.4803
    ]
   },
   {
    "h": "18:30",
    "a": "Retorno JR Yokosuka Line → Shimbashi/Tokyo e jantar leve",
    "como": "Pegue JR Yokosuka Line direto de Kamakura de volta a Shimbashi/Tokyo (~55 min) e jante perto do hotel em Ginza (amanhã é dia de respiro D8!).",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Kotoku-in (Grande Buda de Kamakura)",
    "url": "https://www.google.com/maps/search/?api=1&query=Kotoku-in+Great+Buddha+Kamakura"
   },
   {
    "nome": "Hase-dera (Kamakura)",
    "url": "https://www.google.com/maps/search/?api=1&query=Hase-dera+Kamakura"
   },
   {
    "nome": "Enoshima",
    "url": "https://www.google.com/maps/search/?api=1&query=Enoshima+Fujisawa+Kanagawa"
   }
  ],
  "plataforma": "JR Yokosuka + Enoden",
  "saidaEstacao": "Kamakura: East/West Exit (acesso à plataforma do trem Enoden) → descer na estação Hase.",
  "stationBanner": {
   "saida": "Kamakura: East/West Exit (acesso à linha Enoden) → descer na estação Hase (5 min a pé do Buda)",
   "lockers": "Coin Lockers na Estação Kamakura (caso compre lembrancinhas antes de ir a Enoshima)",
   "trem": "JR Yokosuka Line (direto Shimbashi/Tokyo → Kamakura, ~55 min) + trem local Enoden (~5 min)"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (hotéis sem café incluso)",
    "detalhe": "Café antes de embarcar às 08:30.",
    "horario": "07:30",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Shirasu-don em Hase / Kamakura",
    "detalhe": "Prato regional com manjubinhas frescas ou cozidas sobre arroz.",
    "horario": "11:30–15:00 (confirmar horário local)",
    "pagamento": "Dinheiro (preferencial)",
    "url": "https://www.google.com/maps/search/?api=1&query=Shirasu+don+Hase+Kamakura"
   },
   {
    "turno": "Jantar",
    "local": "Ginza (Sukiya / Depachika)",
    "detalhe": "Jantar rápido para aproveitar o dia de respiro amanhã.",
    "horario": "19:00",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Sukiya+Ginza+Tokyo"
   }
  ],
  "rotaGuia": "Pegue a JR Yokosuka Line direto de Shimbashi ou Tokyo Station até Kamakura e troque para a Enoden até Hase. Enoshima é opcional: mantenha só se houver tempo e disposição."
 },
 {
  "dia": 8,
  "base": "Tóquio",
  "foco": "Bloco Clima D6–D9 · Respiro + Sakazen (3L–5L) + Takkyubin → Quioto",
  "risco": "baixo",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Ginza-Sanchome",
  "hotelEnd": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061",
  "transporte": "Metrô Marunouchi (Ginza → Shinjuku, ~16 min) + envio Takkyubin para Quioto (Sotetsu Fresa Inn Kyoto-Shijo Karasuma)",
  "horarios": "Lavanderia 08:30 · Sakazen 11:00 · Retorno + Takkyubin 17:30 · Jantar 19:00",
  "atrHorarios": "Sakazen Shinjuku: 11:00–20:00",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço: Shinjuku · Jantar: livre",
  "pagamento": "Cartão (devolução de imposto após confirmação alfandegária na saída; processo e pagamento conforme a loja) + dinheiro.",
  "passes": "IC card.",
  "planoB": "Bloco flutuante D6–D9 (29/10–01/11 · decidir pela previsão 48h antes): Dia mais limpo → Kawaguchiko + Chureito Pagoda; Dia bom/parcialmente nublado (evitar sáb se possível) → Hakone; Dia nublado → Kamakura; Dia chuvoso → Respiro + Lavanderia + Sakazen (3L–5L). Use este dia no dia mais chuvoso entre D6–D9. Independentemente da ordem escolhida no bloco D6–D9, despache a mala Takkyubin para Quioto até a manhã do D9 (01/11, confirmando entrega em 24h) — se enviar entre D6 e D8, peça entrega agendada ('otodoke kiboubi' / お届け希望日) para 02/11/2027.",
  "cortar": "Qualquer compromisso cansativo.",
  "manter": "Lavar roupas da semana 1 (coin laundry), Sakazen Shinjuku (3L–5L) e despacho da mala grande via Takkyubin para Quioto com entrega agendada (otodoke kiboubi) para 02/11/2027 (D10).",
  "dica": "Bloco flutuante D6–D9 (29/10–01/11 · decidir pela previsão 48h antes): Dia mais limpo → Kawaguchiko + Chureito Pagoda; Dia bom/parcialmente nublado (evitar sáb se possível) → Hakone; Dia nublado → Kamakura; Dia chuvoso → Respiro + Lavanderia + Sakazen (3L–5L). Ordem sem carregar sacolas no Shinkansen: faça a lavanderia (~¥ 500–800) às 08:30, vá à Sakazen Shinjuku às 11:00 (Marunouchi direto de Ginza, ~16 min), volte ao hotel em Ginza às 17:30 para colocar as roupas 3L–5L compradas dentro da mala grande e entregue na recepção para envio Yamato Takkyubin (~¥ 2.500) com entrega agendada ('otodoke kiboubi' / お届け希望日) para 02/11/2027 (D10) — a coleta sai na manhã do D9 sem conflitar com o ônibus das 06:45. Regra Tax-Free (01/11/2026+): mínimo ¥ 5.000 (sem imposto) por loja/dia, recibo único, sem saco lacrado; concentre compras em conta global com saldo em JPY (ex.: Wise) para evitar dupla conversão no estorno pós-KIX. Alerta Halloween (dom 31/10): evite Shibuya à noite.",
  "notaExcel": "Despachar mala grande para Quioto via Takkyubin.",
  "koyo": null,
  "food": 4000,
  "transp": 3700,
  "ingressos": 0,
  "hotelYen": 10000,
  "compras": 42000,
  "dinheiro": 2000,
  "reservas": [
   {
    "item": "Takkyubin — mala de Tóquio para Quioto",
    "canal": "Recepção hotel / Yamato",
    "url": "https://www.kuronekoyamato.co.jp/ytc/en/send/services/takkyubin/",
    "prazo": "Entre D6 e a manhã do D9 (01/11 · confirmar entrega 24h para 02/11)",
    "urgencia": "alta",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "08:30",
    "a": "Lavanderia (coin laundry ~¥ 500–800) — ciclo 1",
    "como": "Coloque as roupas da semana 1 na máquina de lavar+secar do hotel (Sotetsu Fresa Inn Ginza) logo cedo (~2h de ciclo) enquanto toma café em konbini/padaria próxima.",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   },
   {
    "h": "11:00",
    "a": "Metrô Marunouchi → Sakazen Shinjuku (3L–5L, abre 11:00)",
    "como": "Pegue o Metrô Marunouchi direto de Ginza até Shinjuku (~16 min) e caminhe ~7 min até a Sakazen Shinjuku (Shinjuku 2-19-13; horário 11:00–20:00). Leve passaporte físico para Tax-Free (recibo único; pague em conta global em JPY para evitar perda cambial no estorno pós-KIX).",
    "mapNome": "Sakazen Shinjuku (3L–5L)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sakazen+Shinjuku+2-19-13+Tokyo",
    "coords": [
     35.6915,
     139.7011
    ]
   },
   {
    "h": "13:00",
    "a": "Almoço em Shinjuku (Shin Udon / Fuunji / Yakiniku Like / CoCo Ichibanya)",
    "como": "Opções rápidas e bem avaliadas no próprio eixo de Shinjuku, sem sair do trajeto: Shin Udon, Fuunji (tsukemen), Yakiniku Like ou CoCo Ichibanya.",
    "mapNome": "Fuunji / Shinjuku",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Fuunji+Shinjuku+Tokyo",
    "coords": [
     35.6865,
     139.6967
    ]
   },
   {
    "h": "15:00",
    "a": "Opcional leve: Nakano Broadway ou Mirante da Prefeitura de Tóquio (grátis)",
    "como": "Pegue JR Chuo Line de Shinjuku até Nakano (~5 min, North Exit → Sun Mall até Nakano Broadway) ou caminhe 15 min pela West Exit até o Mirante da Prefeitura de Tóquio (grátis).",
    "mapNome": "Nakano Broadway (Mandarake)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Nakano+Broadway+Tokyo",
    "coords": [
     35.7092,
     139.6657
    ]
   },
   {
    "h": "17:30",
    "a": "Retorno ao hotel + despachar mala grande via Takkyubin → Quioto (~¥ 2.500)",
    "como": "Volte ao Sotetsu Fresa Inn Ginza, acomode as compras da Sakazen (3L–5L) e roupas limpas dentro da mala grande (deixe na mochila troca para 2 noites) e entregue na recepção para envio Yamato Takkyubin ao Sotetsu Fresa Inn Kyoto-Shijo Karasuma com entrega agendada ('otodoke kiboubi' / お届け希望日) para 02/11/2027 (D10). A coleta ocorre na manhã do D9, sem conflitar com a saída às 06:45.",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   },
   {
    "h": "19:00",
    "a": "Jantar em Ginza / Marunouchi (evitar Shibuya no Halloween)",
    "como": "ALERTA HALLOWEEN (dom 31/10): evite Shibuya à noite (esquema policial rígido e ruas lotadas). Jante com calma em Ginza/Marunouchi: depachika de Ginza (Matsuya/Mitsukoshi), Tsukiji Sushi Yamaharu ou Midori Sushi Nihonbashi.",
    "mapNome": "Midori Sushi Nihonbashi / Ginza",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Midori+Sushi+Nihonbashi+Tokyo",
    "coords": [
     35.6852,
     139.774
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Sakazen Shinjuku (3L–5L)",
    "url": "https://www.google.com/maps/search/?api=1&query=Sakazen+Shinjuku+2-19-13+Tokyo"
   },
   {
    "nome": "Shin Udon (Shinjuku)",
    "url": "https://www.google.com/maps/search/?api=1&query=Udon+Shin+Shinjuku+Tokyo"
   },
   {
    "nome": "Fuunji Tsukemen (Shinjuku)",
    "url": "https://www.google.com/maps/search/?api=1&query=Fuunji+Shinjuku+Tokyo"
   },
   {
    "nome": "Yakiniku Like (Shinjuku)",
    "url": "https://www.google.com/maps/search/?api=1&query=Yakiniku+Like+Shinjuku+Tokyo"
   },
   {
    "nome": "Don Quijote Shinjuku",
    "url": "https://www.google.com/maps/search/?api=1&query=Don+Quijote+Shinjuku+Tokyo"
   },
   {
    "nome": "Yodobashi Camera Shinjuku",
    "url": "https://www.google.com/maps/search/?api=1&query=Yodobashi+Camera+Shinjuku+1-16-2+Nishishinjuku+Tokyo"
   },
   {
    "nome": "Nakano Broadway (Mandarake)",
    "url": "https://www.google.com/maps/search/?api=1&query=Nakano+Broadway+Tokyo"
   },
   {
    "nome": "Mirante Prefeitura de Tóquio (Grátis)",
    "url": "https://www.google.com/maps/search/?api=1&query=Tokyo+Metropolitan+Government+Building+Observatory"
   },
   {
    "nome": "Shinjuku Gyoen",
    "url": "https://www.google.com/maps/search/?api=1&query=Shinjuku+Gyoen+National+Garden+Tokyo"
   },
   {
    "nome": "Tsukiji Sushi Yamaharu (Tóquio)",
    "url": "https://www.google.com/maps/search/?api=1&query=Tsukiji+Sushi+Yamaharu+Tokyo"
   },
   {
    "nome": "Midori Sushi Nihonbashi (Tóquio)",
    "url": "https://www.google.com/maps/search/?api=1&query=Midori+Sushi+Nihonbashi+Tokyo"
   }
  ],
  "plataforma": "Marunouchi + Takkyubin",
  "saidaEstacao": "Ginza: Saída A13 / Higashi-Ginza Saída A8 · Shinjuku: East Exit (Sakazen) · West Exit (Mirante Prefeitura).",
  "stationBanner": {
   "saida": "Ginza Saída A13 (hotel) · Shinjuku East Exit (Sakazen) · West Exit (Mirante Prefeitura)",
   "lockers": "Não precisa de locker: mala grande vai direto da recepção do hotel para Quioto via Takkyubin (entrega agendada 02/11)",
   "trem": "Metrô Marunouchi (Ginza → Shinjuku, ~16 min) · Opcional Nakano Broadway: JR Chuo de Shinjuku (~5 min)"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local perto de Ginza",
    "detalhe": "Enquanto roda o ciclo de lavanderia (hotéis sem café incluso).",
    "horario": "08:30",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Shin Udon, Fuunji, Yakiniku Like ou CoCo Ichibanya (Shinjuku)",
    "detalhe": "Opções no eixo de Shinjuku logo após a Sakazen (sem sair do roteiro).",
    "horario": "13:00 (confirmar horário local)",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Fuunji+Shinjuku+Tokyo"
   },
   {
    "turno": "Jantar",
    "local": "Depachika Ginza, Tsukiji Sushi Yamaharu ou Midori Sushi Nihonbashi",
    "detalhe": "Eixo Ginza/Marunouchi — longe da lotação de Halloween em Shibuya.",
    "horario": "19:00 (confirmar horário local)",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Midori+Sushi+Nihonbashi+Tokyo"
   }
  ],
  "rotaGuia": "Faça primeiro as compras na Sakazen Shinjuku (11:00), volte ao hotel em Ginza às 17:30 para acomodar as roupas 3L–5L na mala grande e despache o Takkyubin na recepção à noite (entrega agendada 'otodoke kiboubi' para 02/11/2027), indo livre para o jantar."
 },
 {
  "dia": 9,
  "base": "Tóquio",
  "foco": "Bloco Clima D6–D9 · Kawaguchiko + Chureito Pagoda (dia mais limpo)",
  "risco": "medio",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Ginza-Sanchome",
  "hotelEnd": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061",
  "transporte": "Highway Bus (Tokyo Station Yaesu South Exit → Kawaguchiko, ~2h, reserva obrigatória; alternativa Busta Shinjuku) + trem Fujikyu Railway até Shimoyoshida (~10–15 min de caminhada + escadaria até Chureito)",
  "horarios": "Saída 06:45 · Lago/Chureito 09:00–15:30 · Retorno Tóquio ~18:00",
  "atrHorarios": "Chureito Pagoda: 24h · Lago Kawaguchiko",
  "refeicoes": "Café: konbini · Almoço: Houtou Fudou (unidade Estação Kawaguchiko) · Jantar: Ginza / Tokyo Station",
  "pagamento": "Ônibus: reserva antecipada/cartão. Comércio local: dinheiro/IC.",
  "passes": "Trecho avulso de ônibus highway.",
  "planoB": "Bloco flutuante D6–D9 (29/10–01/11 · decidir pela previsão 48h antes): Dia mais limpo de semana (evitar sáb D7 pelo trânsito na Chuo Expressway na volta) → Kawaguchiko + Chureito Pagoda; Dia bom/parcialmente nublado → Hakone; Dia nublado → Kamakura; Dia chuvoso → Respiro + Lavanderia + Sakazen (3L–5L). Se o Highway Bus das 06:45 estiver esgotado 48h antes: usar plano B de trem (JR Chuo Line de Shinjuku até Otsuki + Fujikyu Railway direto para Shimoyoshida/Kawaguchiko, ~2h15–2h30). Se Fuji fechar: margem do Lago Kawaguchiko + Houtou e retorno antecipado.",
  "cortar": "Extras distantes se houver neblina.",
  "manter": "Lago Kawaguchiko, Chureito Pagoda e retorno no fim da tarde.",
  "dica": "Bloco flutuante D6–D9 (29/10–01/11 · decidir pela previsão 48h antes): priorize dia de semana limpo (sex D6 ou seg D9; evite sábado D7 pelo trânsito pesado de retorno na Chuo Expressway, que pode estender a volta para 3h+). Flexibilidade do transporte: reserve o Highway Bus com política de remarcação ou compre 2–3 dias antes após confirmar céu limpo; se os horários da manhã (06:45–08:00) já estiverem esgotados, acione o plano B de trem (JR Chuo Line de Shinjuku → Otsuki + Fujikyu Railway → Shimoyoshida/Kawaguchiko, aceita Suica). Despache o Takkyubin na noite do D8 (após a Sakazen) para não depender de entrega na recepção às 06:45. Saindo de Ginza, embarque no terminal da Tokyo Station Yaesu South Exit (~12 min a pé ou 1 parada Marunouchi; alternativa: Busta Shinjuku). Para o Chureito Pagoda, desça em Shimoyoshida (Fujikyu) cedo. Confirme o retorno antes das 16:45 (pôr do sol). Evento opcional ¥ 0: Tori-no-Ichi (previsão 02/11/2027, começa à 00:00 de 01/11 → 02/11 no Otori Shrine em Asakusa ou Hanazono Shrine em Shinjuku — confirmar 2027) e Meiji Jingu Autumn Grand Festival (01–03/11).",
  "notaExcel": null,
  "koyo": "Início da folhagem nas encostas ao redor do Lago Kawaguchiko.",
  "food": 4500,
  "transp": 5300,
  "ingressos": 0,
  "hotelYen": 10000,
  "compras": 0,
  "dinheiro": 3500,
  "reservas": [
   {
    "item": "Ônibus Tokyo Station ↔ Kawaguchiko (ida/volta · política flexível p/ Bloco D6–D9)",
    "canal": "Highway Bus / Keiō",
    "url": "https://www.highwaybus.com/gp/inbound/index",
    "prazo": "2–3 dias antes (previsão 48h, fora de fim de semana) ou tarifa c/ remarcação",
    "urgencia": "alta",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "06:45",
    "a": "Ônibus Highway (Tokyo Station Yaesu South Exit → Kawaguchiko)",
    "como": "Reserve o Highway Bus com remarcação ou 2–3 dias antes conforme a previsão de céu limpo (48h antes), e despache o Takkyubin até o D8 (sair às 06:45 hoje arrisca perder o corte de coleta 24h)! Chegue com 15 min de antecedência ao terminal rodoviário na Yaesu South Exit da Tokyo Station (~12 min a pé de Ginza ou 1 parada Marunouchi; alternativa: Busta Shinjuku) com o bilhete/QR do Highway Bus reservado (~2h de viagem).",
    "mapNome": "Tokyo Station Yaesu South Exit (Bus)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Tokyo+Station+Yaesu+South+Exit+Bus+Terminal",
    "coords": [
     35.6801,
     139.7685
    ]
   },
   {
    "h": "09:00",
    "a": "Trem Fujikyu → Shimoyoshida + Chureito Pagoda",
    "como": "Da Estação Kawaguchiko, pegue a linha local Fujikyu Railway (aceita Suica, ~13 min) até Shimoyoshida e caminhe ~10–15 min (+ ~400 degraus) até o mirante do Chureito Pagoda (aberto 24h).",
    "mapNome": "Chureito Pagoda",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Chureito+Pagoda+Fujiyoshida",
    "coords": [
     35.5013,
     138.8014
    ]
   },
   {
    "h": "11:30",
    "a": "Margem do Lago Kawaguchiko e almoço: Houtou Fudou (unidade Estação Kawaguchiko)",
    "como": "Volte pela Fujikyu até Kawaguchiko (~13 min) e almoce no Houtou Fudou (unidade em frente à Estação Kawaguchiko, 11:00–19:00; macarrão grosso regional na panela de ferro, ~¥ 1.200–1.500).",
    "mapNome": "Houtou Fudou (Kawaguchiko)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Houtou+Fudou+Kawaguchiko",
    "coords": [
     35.5125,
     138.7478
    ]
   },
   {
    "h": "15:30",
    "a": "Ônibus Highway de retorno → Tokyo Station (antes do pôr do sol ~16:45)",
    "como": "Esteja na plataforma da Estação Kawaguchiko 15 min antes do horário reservado para voltar à Tokyo Station (~2h).",
    "mapNome": "Estação Kawaguchiko",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kawaguchiko+Station+Yamanashi",
    "coords": [
     35.4982,
     138.7689
    ]
   },
   {
    "h": "19:00",
    "a": "Jantar em Ginza / Tokyo Station e preparo da mochila de check-out",
    "como": "Jante perto de Tokyo Station ou Ginza (depachika após 19:30 economiza) e deixe tudo pronto para o Shinkansen amanhã às 10:00.",
    "mapNome": "Sotetsu Fresa Inn Ginza-Sanchome",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
    "coords": [
     35.6725,
     139.7681
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Lago Kawaguchiko",
    "url": "https://www.google.com/maps/search/?api=1&query=Lake+Kawaguchiko+Yamanashi"
   },
   {
    "nome": "Chureito Pagoda",
    "url": "https://www.google.com/maps/search/?api=1&query=Chureito+Pagoda+Fujiyoshida"
   },
   {
    "nome": "Houtou Fudou (Kawaguchiko)",
    "url": "https://www.google.com/maps/search/?api=1&query=Houtou+Fudou+Kawaguchiko"
   }
  ],
  "plataforma": "Highway Bus + Fujikyu",
  "saidaEstacao": "Tokyo Station: Yaesu South Exit (terminal de ônibus Highway Bus — 12 min a pé ou 1 parada de Ginza).",
  "stationBanner": {
   "saida": "Tokyo Station: Yaesu South Exit (terminal Highway Bus) · alternativa: Busta Shinjuku",
   "lockers": "Coin Lockers na Estação Kawaguchiko (caso não queira carregar mochila na subida do Chureito)",
   "trem": "Highway Bus (Tokyo Station Yaesu → Kawaguchiko, ~2h) + trem Fujikyu Railway → Shimoyoshida"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini (Ginza / Tokyo Station antes das 06:45)",
    "detalhe": "Comprar café e sanduíche antes de embarcar no ônibus.",
    "horario": "06:20",
    "pagamento": "Suica",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Houtou Fudou (unidade em frente à Estação Kawaguchiko)",
    "detalhe": "Sopa de missô com macarrão largo e abóbora; ótimo para o frio da montanha.",
    "horario": "11:00–19:00 (confirmar horário local)",
    "pagamento": "Dinheiro (preferencial)",
    "url": "https://www.google.com/maps/search/?api=1&query=Houtou+Fudou+Kawaguchiko"
   },
   {
    "turno": "Jantar",
    "local": "Ginza / Tokyo Station (Depachika / Tsukiji Yamaharu / livre)",
    "detalhe": "Jantar leve perto da base de Tóquio.",
    "horario": "19:00",
    "pagamento": "Cartão / Dinheiro",
    "url": ""
   }
  ],
  "rotaGuia": "Aloque Kawaguchiko no dia de semana de céu mais limpo do bloco D6–D9 (evite sábado D7 pelo trânsito na volta). Se o Highway Bus das 06:45 esgotar 48h antes, vá de trem (JR Chuo até Otsuki + Fujikyu Railway direto a Shimoyoshida/Kawaguchiko). Garanta o despacho do Takkyubin na noite anterior (D8)."
 },
 {
  "dia": 10,
  "base": "Quioto",
  "foco": "Shinkansen Tóquio → Quioto + teamLab Biovortex",
  "risco": "baixo",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
  "hotelEnd": "160 Dojisyacho, Shimogyo-ku, Kyoto 600-8421",
  "transporte": "Metrô Marunouchi (Ginza → Tokyo Station, 1 parada ~2 min, ou táxi/caminhada) + Tokaido Shinkansen (EX Hayatoku 21, fora do pico, ~2h15–2h35) → Metrô Karasuma Line até Shijo",
  "horarios": "Shinkansen ~10:00 · Chegada ~12:30 · teamLab 14:30 (~2h30) · Check-in Shijo ~17:30",
  "atrHorarios": "teamLab Biovortex Kyoto: horário marcado · Gion / Pontocho: livre (lanternas acendem ~17:00)",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço: Kyoto Ramen Koji (Kyoto Station) · Jantar: Gion/Shijo (Men-ya Inoichi ou Katsukura)",
  "pagamento": "Shinkansen: cartão/SmartEX. Metrô/ônibus: IC card.",
  "passes": "EX Hayatoku 21 (~¥ 12.430, comprado com 21+ dias de antecedência — economiza ~¥ 1.740 frente ao Nozomi avulso de ~¥ 14.170).",
  "planoB": "Se atrasar na chegada: deixar mochila no locker da Kyoto Station, ir direto ao teamLab 14:30 (~2h30) e fazer check-in às 17:30.",
  "cortar": "Segunda atração grande no dia da viagem.",
  "manter": "Deslocamento fora do pico, retirada da mala e 1 passeio leve.",
  "dica": "Fluxo sem bate-volta inútil (poupa ~45 min e 2 deslocamentos de metrô): como sua mala grande já estará no Sotetsu Fresa Inn Shijo via Takkyubin, ao descer do Shinkansen na Kyoto Station (~12:30), guarde apenas a mochila num coin locker da estação (~¥ 500–700, aceita Suica), almoce na própria estação (Kyoto Ramen Koji, 10º andar) e caminhe ~7 min pela Hachijo East Exit direto ao teamLab Biovortex Kyoto (14:00–14:30). Só depois siga de metrô Karasuma até Shijo para o check-in (~17:30, pois o teamLab dura ~2h30 sem reentrada) e saia para Gion/Pontocho. Compre o Shinkansen via SmartEX (EX Hayatoku 21, 21+ dias antes) e cadastre/teste o cartão 3D Secure 2.0 no SmartEX 1 semana antes (início out/2027); peça assentos E e D (lado do Monte Fuji). Dica noturna: o To-ji (perto da Kyoto Station) já tem iluminação de outono à noite — se preferir encaixá-lo hoje pós-Gion em vez do D11, também é ótimo. Regra SmartEX: EX Hayatoku 21 NÃO permite trocar de trem após a compra (só cancelar pagando ¥ 320 e recomprar). Alerta teamLab: validar se terça 02/11 não entra em manutenção pontual.",
  "notaExcel": "Base 2: Sotetsu Fresa Inn Kyoto-Shijo Karasuma (6 noites).",
  "koyo": null,
  "food": 4500,
  "transp": 14100,
  "ingressos": 4800,
  "hotelYen": 9400,
  "compras": 0,
  "dinheiro": 3000,
  "reservas": [
   {
    "item": "Shinkansen Tóquio → Quioto (EX Hayatoku 21 ~¥ 12.430 · cadastrar e testar cartão 3D Secure 2.0 no SmartEX 1 semana antes, início de out/2027)",
    "canal": "SmartEX",
    "url": "https://smart-ex.jp/en/index.php",
    "prazo": "Testar cartão início out/2027; comprar 21+ dias antes (até 12/10/2027)",
    "urgencia": "alta",
    "status": "A reservar"
   },
   {
    "item": "Ingresso teamLab Biovortex Kyoto (02/11/2027 — horário 14:30)",
    "canal": "Site oficial teamLab",
    "url": "https://www.teamlab.art/e/kyoto/",
    "prazo": "1–2 meses antes (validar se terça 02/11 não entra em manutenção)",
    "urgencia": "alta",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "08:30",
    "a": "Café, check-out em Ginza e deslocamento → Tokyo Station",
    "como": "Saia sem mala grande (enviada no Takkyubin até a manhã do D9 com destino ao hotel em Quioto). De Ginza-Sanchome, pegue 1 parada no Metrô Marunouchi (Ginza → Tokyo Station, ~2 min), vá de táxi (~5 min) ou caminhe ~12 min até a Tokyo Station e siga placas verdes 'Tokaido Shinkansen'.",
    "mapNome": "Tokyo Station (Shinkansen)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Tokyo+Station+Tokaido+Shinkansen",
    "coords": [
     35.6812,
     139.7671
    ]
   },
   {
    "h": "10:00",
    "a": "Tokaido Shinkansen Tóquio → Quioto (assentos E e D)",
    "como": "Pegue um café/snack antes da catraca. Passe com QR SmartEX ou cartão IC vinculado; embarque nos assentos E e D (fileira de 2 lugares no lado direito, vista do Monte Fuji). Viagem de ~2h15–2h35 até Kyoto Station (~12:30).",
    "mapNome": "Estação de Quioto (Kyoto Station)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kyoto+Station",
    "coords": [
     34.9858,
     135.7588
    ]
   },
   {
    "h": "12:30",
    "a": "Coin Locker na Kyoto Station + Almoço no Kyoto Ramen Koji (10F)",
    "como": "Ao desembarcar (~12:30), NÃO vá ao hotel ainda (o quarto geralmente só libera às 15:00 e sua mala grande já chegou lá via Takkyubin!). Guarde apenas a mochila em um coin locker da Kyoto Station (~¥ 500–700, aceita Suica/ICOCA) e almoce sem pressa no Kyoto Ramen Koji (10º andar do prédio da estação).",
    "mapNome": "Kyoto Ramen Koji (Kyoto Station)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kyoto+Ramen+Koji+Kyoto+Station",
    "coords": [
     34.9855,
     135.7574
    ]
   },
   {
    "h": "14:30",
    "a": "teamLab Biovortex Kyoto (7 min a pé da Kyoto Station · Hachijo East Exit)",
    "como": "Saia pela Hachijo East Exit e caminhe ~7 min direto até o teamLab Biovortex Kyoto (chegar ~14:00–14:15 p/ janela de 14:30 com o QR salvo offline). Visita dura ~2h30 sem reentrada (saída ~17:00). Elimina ~45 min e 2 idas e vindas inúteis de metrô!",
    "mapNome": "teamLab Biovortex Kyoto",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=teamLab+Biovortex+Kyoto",
    "coords": [
     34.983,
     135.7647
    ]
   },
   {
    "h": "17:30",
    "a": "Metrô Karasuma → Shijo + Check-in Sotetsu Fresa Inn + mala Takkyubin",
    "como": "Volte à Kyoto Station para pegar a mochila do locker, embarque no Metrô Karasuma Line (2 paradas, ~4 min) até Shijo (Saída 24 ou 26 c/ elevador) e caminhe ~2 min até o Sotetsu Fresa Inn. Check-in direto com quarto já liberado e retirada da mala na recepção!",
    "mapNome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
    "coords": [
     35.0023,
     135.7589
    ]
   },
   {
    "h": "18:15",
    "a": "Caminhada noturna e lanternas em Gion / Shirakawa / Pontocho",
    "como": "Saindo do hotel já sem bagagem, caminhe direto ao eixo Gion / Hanamikoji / canal Shirakawa e Pontocho (em 02/11 o pôr do sol ocorre ~17:03, então você já pega as ruas tradicionais totalmente iluminadas pelas lanternas noturnas).",
    "mapNome": "Gion Shirakawa",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Gion+Shirakawa+Kyoto",
    "coords": [
     35.0056,
     135.7745
    ]
   },
   {
    "h": "19:30",
    "a": "Jantar em Quioto (Men-ya Inoichi ou Katsukura)",
    "como": "Ambos ficam a poucos minutos a pé entre Pontocho e o hotel no eixo Shijo/Kawaramachi/Sanjo. Para Men-ya Inoichi (ramen Michelin Bib Gourmand), passe antes para pegar senha se houver fila.",
    "mapNome": "Men-ya Inoichi Kyoto",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Men-ya+Inoichi+Kyoto",
    "coords": [
     35.0005,
     135.7634
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Kyoto Ramen Koji (Kyoto Station)",
    "url": "https://www.google.com/maps/search/?api=1&query=Kyoto+Ramen+Koji+Kyoto+Station"
   },
   {
    "nome": "teamLab Biovortex Kyoto",
    "url": "https://www.google.com/maps/search/?api=1&query=teamLab+Biovortex+Kyoto"
   },
   {
    "nome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "url": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto"
   },
   {
    "nome": "Gion (Quioto)",
    "url": "https://www.google.com/maps/search/?api=1&query=Gion+Higashiyama+Kyoto"
   },
   {
    "nome": "Men-ya Inoichi (Ramen — Quioto)",
    "url": "https://www.google.com/maps/search/?api=1&query=Men-ya+Inoichi+Kyoto"
   },
   {
    "nome": "Katsukura Tonkatsu (Quioto)",
    "url": "https://www.google.com/maps/search/?api=1&query=Katsukura+Tonkatsu+Kyoto"
   }
  ],
  "plataforma": "Tokaido Shinkansen",
  "saidaEstacao": "Tokyo Station: placas verdes Tokaido Shinkansen · Quioto: Estação Shijo / Hankyu Karasuma Saídas 24 ou 26 (com elevador/escada rolante).",
  "stationBanner": {
   "saida": "Quioto: Estação Shijo / Hankyu Karasuma Saídas 24 ou 26 (com elevador/escada rolante)",
   "lockers": "Obrigatório na chegada (~12:30): Coin Locker na Kyoto Station p/ mochila enquanto almoça no Ramen Koji e visita o teamLab (mala grande já está no hotel!)",
   "trem": "Metrô Marunouchi (Ginza → Tokyo, ~2 min) + Tokaido Shinkansen (~2h15–2h35) + Metrô Karasuma (→ Shijo, ~4 min)"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (hotéis sem café incluso)",
    "detalhe": "Antes do check-out às 09:00.",
    "horario": "08:30",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Kyoto Ramen Koji (10º andar · Kyoto Station)",
    "detalhe": "Galeria com ~9 casas regionais de ramen dentro da própria estação (~¥ 1.000–1.400); perfeito entre o Shinkansen (12:30) e o teamLab (14:30).",
    "horario": "12:30–13:45 (estação aberta 11:00–22:00)",
    "pagamento": "Dinheiro / IC card (máquinas)",
    "url": "https://www.google.com/maps/search/?api=1&query=Kyoto+Ramen+Koji+Kyoto+Station"
   },
   {
    "turno": "Jantar",
    "local": "Men-ya Inoichi (Dashi Ramen) ou Katsukura Tonkatsu",
    "detalhe": "Pertinho da base Shijo-Karasuma; excelente primeira refeição em Quioto.",
    "horario": "17:30–21:00 (confirmar horário local)",
    "pagamento": "Dinheiro / Cartão",
    "url": "https://www.google.com/maps/search/?api=1&query=Men-ya+Inoichi+Kyoto"
   }
  ],
  "rotaGuia": "Ao chegar na Kyoto Station (~12:30), NÃO suba ao hotel antes do teamLab: deixe a mochila em um coin locker da estação, almoce no Kyoto Ramen Koji, caminhe ~7 min até o teamLab Biovortex (14:30) e faça check-in em Shijo apenas às ~17:30 (teamLab dura ~2h30), saindo direto para Gion/Pontocho."
 },
 {
  "dia": 11,
  "base": "Quioto",
  "foco": "Fushimi Inari cedo + Nishiki Market + Iluminação Noturna To-ji (3/11)",
  "risco": "alto",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
  "hotelEnd": "160 Dojisyacho, Shimogyo-ku, Kyoto 600-8421",
  "transporte": "Metrô Shijo → Kyoto Station + JR Nara Line (usar trem Local que pare em Inari, ~5 min) → retorno ao eixo Shijo/Nishiki Market",
  "horarios": "Inari <07:00 · Nishiki ~11:30 · Jantar cedo 17:15 · To-ji iluminado 18:30–21:00",
  "atrHorarios": "Fushimi Inari: 24h · To-ji iluminação noturna outono: 18:00–21:30 (última entrada 21:00; ¥ 1.000, ref. 2026: 31/10–13/12 — confirmar 2027)",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço: Nishiki Market · Jantar: livre",
  "pagamento": "Nishiki: dinheiro. JR: IC card.",
  "passes": "IC card.",
  "planoB": "Se chuva forte ou lotação do feriado 3/11: encurtar subida e focar Nishiki + cafés.",
  "cortar": "Deslocamentos longos no pico do feriado.",
  "manter": "Fushimi Inari antes das 07:00, Compeed preventivo, descanso à tarde e To-ji iluminado à noite.",
  "dica": "3/11 é feriado nacional (Bunka no Hi): chegue a Fushimi Inari antes das 07:00 para pegar os torii vazios. Na JR Nara Line, embarque no trem Local (trens Rapid passam direto por Inari). A estação Inari fica em frente ao portão do santuário. No Nishiki Market (~11:30), leve ienes em espécie e saquinho para lixo. À noite: iluminação especial de outono do Templo To-ji (ref. 2026: 31/10–13/12, 18:00–21:30, última entrada 21:00, ¥ 1.000 — confirmar datas oficiais 2027 perto da viagem). Como fica a ~15 min a pé da Kyoto Station (ou 1 parada Kintetsu até Toji), também funciona como alternativa na noite do D10 se preferir. (Nota: Kiyomizu-dera e Eikando costumam abrir iluminação noturna apenas após 20/11.)",
  "notaExcel": "Feriado nacional Bunka no Hi (3/11/2027).",
  "koyo": "Transição de outono em Quioto; pagode de 5 andares do To-ji com iluminação noturna especial (ref. 2026: 31/10–13/12 · confirmar datas 2027; Kiyomizu-dera e Eikando só abrem à noite após 20/11).",
  "food": 4500,
  "transp": 500,
  "ingressos": 1000,
  "hotelYen": 9400,
  "compras": 0,
  "dinheiro": 3500,
  "reservas": [],
  "cron": [
   {
    "h": "06:00",
    "a": "Café em konbini + Compeed preventivo (feriado 3/11)",
    "como": "3/11 é feriado nacional (Bunka no Hi): sair às 06:20 garante chegar ao Fushimi Inari antes das multidões.",
    "mapNome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
    "coords": [
     35.0023,
     135.7589
    ]
   },
   {
    "h": "06:45",
    "a": "Metrô Shijo → Kyoto Station + JR Nara Line (TREM LOCAL) → Inari",
    "como": "ATENÇÃO: na JR Nara Line (plataformas 8–10 de Kyoto Station), pegue o trem LOCAL (普通), pois o trem Rapid passa direto sem parar em Inari! Viagem de ~5 min.",
    "mapNome": "Estação JR Inari",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Inari+Station+Kyoto",
    "coords": [
     34.9676,
     135.7707
    ]
   },
   {
    "h": "07:00",
    "a": "Fushimi Inari Taisha (túneis de torii antes do pico)",
    "como": "Santuário aberto 24h e gratuito. Atravesse os portais Senbon Torii e suba até o mirante Yotsutsuji (~30–40 min, vista panorâmica de Quioto) — ponto ideal para retornar sem encarar as 2h extras até o topo. Na descida, pegue a trilha lateral à esquerda para fugir do fluxo de subida do feriado.",
    "mapNome": "Fushimi Inari Taisha",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Fushimi+Inari+Taisha+Kyoto",
    "coords": [
     34.9671,
     135.7727
    ]
   },
   {
    "h": "11:30",
    "a": "Retorno ao centro + Almoço no Nishiki Market",
    "como": "Volte pelo trem Local JR Inari → Kyoto Station + Metrô até Shijo (~15 min) e caminhe ~5 min até o Nishiki Market (lojas operam ~10:00–17:30 (referência)). Leve dinheiro em espécie e saquinho para lixo.",
    "mapNome": "Nishiki Market",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Nishiki+Market+Kyoto",
    "coords": [
     35.005,
     135.7649
    ]
   },
   {
    "h": "15:00",
    "a": "Descanso no hotel + Jantar cedo às 17:15 (Katsukura Sanjo ou Men-ya Inoichi Hanare)",
    "como": "Fugir das ruas lotadas do feriado no meio da tarde, descansar os pés e jantar cedo às 17:15 perto do hotel (Katsukura Sanjo ou Men-ya Inoichi Hanare — atenção: a matriz Men-ya Inoichi fecha às quartas!).",
    "mapNome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
    "coords": [
     35.0023,
     135.7589
    ]
   },
   {
    "h": "18:30",
    "a": "Iluminação Noturna de Outono — Templo To-ji (18:00–21:30, últ. 21:00, ¥ 1.000)",
    "como": "Pegue o Metrô Karasuma até Kyoto Station (~4 min) e caminhe ~15 min (ou 1 parada na Kintetsu até Toji). Pagode de 5 andares refletido no lago entre bordos iluminados (horário ref. 2026: 18:00–21:30, última entrada 21:00; ¥ 1.000 no portão — confirmar calendário 2027 perto da viagem).",
    "mapNome": "Templo To-ji (Quioto)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=To-ji+Temple+Kyoto",
    "coords": [
     34.9806,
     135.7478
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Fushimi Inari Taisha",
    "url": "https://www.google.com/maps/search/?api=1&query=Fushimi+Inari+Taisha+Kyoto"
   },
   {
    "nome": "Nishiki Market",
    "url": "https://www.google.com/maps/search/?api=1&query=Nishiki+Market+Kyoto"
   },
   {
    "nome": "Templo To-ji (Iluminação Noturna)",
    "url": "https://www.google.com/maps/search/?api=1&query=To-ji+Temple+Kyoto"
   }
  ],
  "plataforma": "JR Nara Line",
  "saidaEstacao": "Estação JR Inari: saída única em frente ao portão torii · Nishiki Market: eixo Shijo-Karasuma / Teramachi.",
  "stationBanner": {
   "saida": "Estação JR Inari: saída única em frente ao portão torii · Nishiki Market: eixo Shijo / Teramachi",
   "lockers": "Não precisa de locker (hotel a 5 min a pé do Nishiki Market)",
   "trem": "Metrô Shijo → Kyoto Station (~4 min) + JR Nara Line TREM LOCAL → Inari (~5 min)"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (antes das 06:20)",
    "detalhe": "Café rápido antes de pegar o primeiro metrô/trem.",
    "horario": "06:00",
    "pagamento": "Suica",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Nishiki Market (petiscos e frutos do mar)",
    "detalhe": "Tamagoyaki, espetos grelhados, polvo e doces tradicionais. Não coma caminhando.",
    "horario": "10:00–17:30 (confirmar horário local)",
    "pagamento": "Dinheiro (obrigatório na maioria)",
    "url": "https://www.google.com/maps/search/?api=1&query=Nishiki+Market+Kyoto"
   },
   {
    "turno": "Jantar",
    "local": "Katsukura Tonkatsu (Sanjo) ou Men-ya Inoichi Hanare",
    "detalhe": "Jantar cedo antes do To-ji (evita colisão às 18:30). Atenção: a matriz Men-ya Inoichi fecha às quartas; use a unidade Hanare.",
    "horario": "17:15",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Katsukura+Tonkatsu+Kyoto"
   }
  ],
  "rotaGuia": "Na Kyoto Station, escolha um trem JR Nara Line Local que pare em Inari; alguns serviços rápidos podem passar direto. Retorne pela mesma conexão e ajuste o passeio ao movimento do feriado."
 },
 {
  "dia": 12,
  "base": "Quioto",
  "foco": "Respiro — Ginkaku-ji + Philosopher's Path + Nanzen-ji",
  "risco": "baixo",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
  "hotelEnd": "160 Dojisyacho, Shimogyo-ku, Kyoto 600-8421",
  "transporte": "Ônibus municipal / táxi curto até Ginkaku-ji → caminhada plana Philosopher's Path → Nanzen-ji → tarde livre",
  "horarios": "Sem horário rígido",
  "atrHorarios": "Ginkaku-ji: 08:30–17:00 · Nanzen-ji: 08:40–17:00",
  "refeicoes": "Café local · Almoço & Matcha (Tsujiri / Nakamura Tokichi) · Jantar leve",
  "pagamento": "Mix (dinheiro e IC card).",
  "passes": "IC card.",
  "planoB": "Se chover forte: substituir caminhada pelo Philosopher's Path por cafés e galerias cobertas (Teramachi / Shinkyogoku).",
  "cortar": "Qualquer maratona de templos — manter o dia como respiro real.",
  "manter": "Ritmo leve: Ginkaku-ji + Philosopher’s Path + Nanzen-ji pela manhã e descanso à tarde (Kiyomizu-dera e Higashiyama ficam para a tarde do D15).",
  "dica": "Dia de respiro real em Quioto: faça apenas Ginkaku-ji (¥ 500) + caminhada plana no Philosopher's Path + Nanzen-ji pela manhã sem pressa, pausa de almoço/matcha em Tsujiri ou Nakamura Tokichi (Gion / Kyoto Station) e tarde livre para descansar as pernas. Kiyomizu-dera + Sannenzaka/Ninenzaka + Higashiyama ficam para a tarde do D15 (após o Palácio Imperial). Dica noturna opcional: a iluminação de outono do Templo Kodai-ji (17:00–22:00, ¥ 800, ref. 2026: 23/10–13/12) está encaixada no D15, mas pode ser antecipada para hoje à noite se o clima favorecer. Transporte 2027: Quioto prevê tarifa diferenciada de ônibus para não-residentes em abr/2027 (~¥ 350–400); priorize metrô (Keage) + táxi dividido (verba ajustada para ¥ 1.500).",
  "notaExcel": null,
  "koyo": "Início do pico no Philosopher's Path e jardins de Nanzen-ji.",
  "food": 4000,
  "transp": 1500,
  "ingressos": 500,
  "hotelYen": 9400,
  "compras": 0,
  "dinheiro": 2500,
  "reservas": [],
  "cron": [
   {
    "h": "09:00",
    "a": "Ginkaku-ji + Philosopher’s Path + Nanzen-ji",
    "como": "Saindo do Sotetsu Fresa Inn (Shijo), a forma mais rápida é táxi direto até Ginkaku-ji (~20 min, ~¥ 1.800–2.200 dividido por 2 — evita ônibus lotado; ingresso ¥ 500). De lá, caminhe no plano pelo Philosopher's Path (~30 min) até o aqueduto e portão de Nanzen-ji (área externa gratuita).",
    "mapNome": "Ginkaku-ji (Quioto)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Ginkaku-ji+Kyoto",
    "coords": [
     35.027,
     135.7982
    ]
   },
   {
    "h": "12:30",
    "a": "Almoço e pausa para café / matcha (Tsujiri ou Nakamura Tokichi)",
    "como": "Pausa tranquila para descanso das pernas e degustação de matcha tradicional.",
    "mapNome": "Tsujiri / Nakamura Tokichi (Quioto)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Tsujiri+Gion+Kyoto",
    "coords": [
     35.0038,
     135.7747
    ]
   },
   {
    "h": "15:00",
    "a": "Tarde livre de descanso no hotel ou galerias cobertas (Teramachi)",
    "como": "Tarde sem compromissos para poupar pernas (Kiyomizu-dera e Higashiyama ficam para a tarde do D15 após o Palácio Imperial).",
    "mapNome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
    "coords": [
     35.0023,
     135.7589
    ]
   },
   {
    "h": "19:00",
    "a": "Jantar leve perto de Shijo Karasuma",
    "como": "Jantar sem pressa perto do hotel (eixo Shijo / Pontocho).",
    "mapNome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
    "coords": [
     35.0023,
     135.7589
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Ginkaku-ji (Quioto)",
    "url": "https://www.google.com/maps/search/?api=1&query=Ginkaku-ji+Kyoto"
   },
   {
    "nome": "Philosopher's Path (Quioto)",
    "url": "https://www.google.com/maps/search/?api=1&query=Philosophers+Path+Kyoto"
   },
   {
    "nome": "Nanzen-ji (Quioto)",
    "url": "https://www.google.com/maps/search/?api=1&query=Nanzen-ji+Temple+Kyoto"
   },
   {
    "nome": "Tsujiri / Nakamura Tokichi (Matcha — Quioto)",
    "url": "https://www.google.com/maps/search/?api=1&query=Tsujiri+Gion+Kyoto"
   }
  ],
  "plataforma": "Ônibus / Táxi · Higashiyama Norte",
  "saidaEstacao": "Eixo Shijo-Karasuma / Metrô Keage (Nanzen-ji) — retorno fácil de ônibus, metrô ou táxi curto.",
  "stationBanner": {
   "saida": "Eixo Shijo-Karasuma · Metrô Tozai (Keage p/ Nanzen-ji) ou táxi direto até Ginkaku-ji",
   "lockers": "Não precisa de locker (dia leve de respiro em Quioto)",
   "trem": "Táxi curto ou ônibus municipal até Ginkaku-ji (~20–25 min) → caminhada plana no Philosopher's Path → Metrô Keage"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Padaria local ou café perto de Shijo Karasuma",
    "detalhe": "Manhã sem horário rígido (dia de respiro).",
    "horario": "08:00–09:00",
    "pagamento": "Cartão / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço & Matcha",
    "local": "Restaurante local + Tsujiri / Nakamura Tokichi",
    "detalhe": "Parfait de matcha e doces tradicionais de Quioto.",
    "horario": "12:30–15:00 (confirmar horário local)",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Tsujiri+Gion+Kyoto"
   },
   {
    "turno": "Jantar",
    "local": "Men-ya Inoichi ou restaurante próximo ao hotel",
    "detalhe": "Refeição leve antes de dormir.",
    "horario": "19:00",
    "pagamento": "Dinheiro / Cartão",
    "url": "https://www.google.com/maps/search/?api=1&query=Men-ya+Inoichi+Kyoto"
   }
  ],
  "rotaGuia": "Dia de respiro real focado apenas no passeio plano entre Ginkaku-ji, Philosopher's Path e Nanzen-ji, com tarde livre. Kiyomizu-dera e Higashiyama ficam para a tarde do D15."
 },
 {
  "dia": 13,
  "base": "Quioto",
  "foco": "Arashiyama + Kinkaku-ji + Ryoan-ji",
  "risco": "medio",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
  "hotelEnd": "160 Dojisyacho, Shimogyo-ku, Kyoto 600-8421",
  "transporte": "Metrô até Kyoto Station + JR Sagano (San-in) Line até Saga-Arashiyama (~15 min) + táxi direto até Kinkaku-ji (~¥ 3.000+ (referência))",
  "horarios": "Arashiyama 08:00 · Kinkaku-ji 11:00",
  "atrHorarios": "Bambuzal Arashiyama: 24h · Kinkaku-ji: 09:00–17:00 · Ryoan-ji: 08:00–17:00",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço: soba/udon perto de Kinkaku-ji/Ryoan-ji · Jantar: Omen Udon (Shijo Pontocho)",
  "pagamento": "Kinkaku-ji: dinheiro. Trem/táxi: IC card/dinheiro.",
  "passes": "IC card.",
  "planoB": "Bambuzal rápido + Kinkaku-ji.",
  "cortar": "Tenryu-ji se houver fila.",
  "manter": "Arashiyama cedo + Kinkaku-ji.",
  "dica": "Chegue ao bambuzal de Arashiyama às 08:00 antes das excursões. Pegar táxi de Arashiyama até Kinkaku-ji evita duas baldeações de ônibus e poupa pernas; como são 2 pessoas, o valor dividido compensa muito.",
  "notaExcel": null,
  "koyo": "Início-meio do koyo em Arashiyama.",
  "food": 4500,
  "transp": 3500,
  "ingressos": 1100,
  "hotelYen": 9400,
  "compras": 0,
  "dinheiro": 3500,
  "reservas": [],
  "cron": [
   {
    "h": "07:00",
    "a": "Café em konbini / padaria local",
    "como": "Sair às 07:30 para pegar o bambuzal de Arashiyama vazio às 08:00.",
    "mapNome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
    "coords": [
     35.0023,
     135.7589
    ]
   },
   {
    "h": "08:00",
    "a": "JR Sagano Line → Saga-Arashiyama + Bambuzal de Arashiyama",
    "como": "Na Kyoto Station, siga placas da JR Sagano (San-in) Line (plataformas 31–33) e embarque até Saga-Arashiyama (~15 min). Saia pela South Exit e caminhe ~10 min até o bambuzal.",
    "mapNome": "Arashiyama Bamboo Grove",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Arashiyama+Bamboo+Grove+Kyoto",
    "coords": [
     35.0168,
     135.6713
    ]
   },
   {
    "h": "11:00",
    "a": "Táxi direto Arashiyama → Kinkaku-ji (Pavilhão Dourado)",
    "como": "Pegue táxi no ponto principal de Arashiyama (~30–45 min no trânsito de sexta em novembro, ~¥ 3.000+ (referência) dividido por 2 — evita 2 baldeações de ônibus). Kinkaku-ji abre 09:00–17:00 (referência) (ingresso ¥ 500 em dinheiro).",
    "mapNome": "Kinkaku-ji (Pavilhão Dourado)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kinkaku-ji+Kyoto",
    "coords": [
     35.0394,
     135.7292
    ]
   },
   {
    "h": "12:30",
    "a": "Almoço na região de Kinkaku-ji + Jardim Zen Ryoan-ji (14:00)",
    "como": "Almoce perto do Kinkaku-ji (soba/udon local) e siga ~15 min a pé ou 5 min de táxi (~¥ 800) até o Templo Ryoan-ji (08:00–17:00, ¥ 600), famoso pelo jardim de pedras Zen (karesansui) e lago com folhagens de outono.",
    "mapNome": "Ryoan-ji Temple Kyoto",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Ryoan-ji+Temple+Kyoto",
    "coords": [
     35.0345,
     135.7183
    ]
   },
   {
    "h": "16:00",
    "a": "Retorno ao centro (Shijo/Kawaramachi) + pausa café / descanso",
    "como": "De Ryoan-ji, pegue ônibus até a estação de metrô Kitaoji ou táxi até a linha Karasuma e desça direto em Shijo (~25 min). Descanse no hotel ou passeie pela galeria coberta Teramachi/Shinkyogoku.",
    "mapNome": "Teramachi Shopping Street Kyoto",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Teramachi+Shopping+Street+Kyoto",
    "coords": [
     35.0061,
     135.7671
    ]
   },
   {
    "h": "18:30",
    "a": "Jantar: Omen Udon (unidade Shijo Pontocho) ou livre",
    "como": "Jante no Omen Udon (unidade Shijo Pontocho, a ~12 min a pé do hotel — muito mais prático que a matriz perto do Ginkaku-ji!): macarrão udon artesanal com legumes da estação e caldo quente (~¥ 1.400–2.000). ATENÇÃO: fecha às 20:00 (último pedido ~19:15); chegar pontualmente às 18:30.",
    "mapNome": "Omen Shijo Pontocho Kyoto",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Omen+Shijo+Pontocho+Kyoto",
    "coords": [
     35.0044,
     135.7709
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Arashiyama Bamboo Grove",
    "url": "https://www.google.com/maps/search/?api=1&query=Arashiyama+Bamboo+Grove+Kyoto"
   },
   {
    "nome": "Kinkaku-ji (Pavilhão Dourado)",
    "url": "https://www.google.com/maps/search/?api=1&query=Kinkaku-ji+Kyoto"
   },
   {
    "nome": "Ryoan-ji Temple (Jardim Zen)",
    "url": "https://www.google.com/maps/search/?api=1&query=Ryoan-ji+Temple+Kyoto"
   },
   {
    "nome": "Omen Udon (Shijo Pontocho — Quioto)",
    "url": "https://www.google.com/maps/search/?api=1&query=Omen+Shijo+Pontocho+Kyoto"
   }
  ],
  "plataforma": "JR Sagano + Táxi",
  "saidaEstacao": "Saga-Arashiyama: South Exit (caminhada de ~10 min até o bambuzal).",
  "stationBanner": {
   "saida": "Saga-Arashiyama: South Exit (caminhada de ~10 min até o Bambuzal)",
   "lockers": "Coin Lockers na Estação Saga-Arashiyama (se precisar)",
   "trem": "Metrô Shijo → Kyoto Station (~4 min) + JR Sagano Line → Saga-Arashiyama (~15 min) + Táxi → Kinkaku-ji"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (07:00)",
    "detalhe": "Café antes de pegar o trem para Arashiyama.",
    "horario": "07:00",
    "pagamento": "Suica",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Restaurante local (soba / udon) perto de Kinkaku-ji / Ryoan-ji",
    "detalhe": "Almoço rápido entre Kinkaku-ji (¥ 500) e Ryoan-ji (¥ 600).",
    "horario": "12:30 (confirmar horário local)",
    "pagamento": "Dinheiro / Cartão",
    "url": "https://www.google.com/maps/search/?api=1&query=Kinkaku-ji+Kyoto"
   },
   {
    "turno": "Jantar",
    "local": "Omen Udon (Shijo Pontocho)",
    "detalhe": "Udon artesanal com legumes da estação e caldo quente (~¥ 1.400–2.000), a ~12 min a pé do hotel. Chegar pontualmente às 18:30.",
    "horario": "18:30 (fecha 20:00 · último pedido ~19:15)",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Omen+Shijo+Pontocho+Kyoto"
   }
  ],
  "rotaGuia": "Arashiyama e Kinkaku-ji ficam em lados diferentes da cidade. O táxi é uma conexão para poupar baldeações; trânsito ou fila podem consumir a margem, então corte uma parada se atrasar."
 },
 {
  "dia": 14,
  "base": "Quioto",
  "foco": "Nara (bate-volta)",
  "risco": "medio",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
  "hotelEnd": "160 Dojisyacho, Shimogyo-ku, Kyoto 600-8421",
  "transporte": "Metrô até Kyoto Station + Kintetsu Nara Line (Express, ~45 min, aceita Suica) até Estação Kintetsu-Nara (~5 min a pé do Parque dos Cervos e Nakatanidou)",
  "horarios": "Trem 08:30 · Retorno-alvo 16:00",
  "atrHorarios": "Todai-ji (nov–mar): 08:00–17:00 (¥ 800 só dinheiro) · Kasuga Taisha (nov): 07:00–17:00 (área paga fecha 16:00, ¥ 700)",
  "refeicoes": "Café: konbini · Lanche: Nakatanidou (mochi) · Almoço: Sanjo-dori · Jantar: Quioto",
  "pagamento": "Templos: dinheiro. Kintetsu / Metrô: IC card (Suica).",
  "passes": "IC card.",
  "planoB": "Parque dos cervos + Todai-ji.",
  "cortar": "Templos extras.",
  "manter": "Parque dos cervos e Todai-ji.",
  "dica": "Sábado (06/11): embarque às 08:30 na Kintetsu Nara Line (Express ~45 min, aceita Suica) na Kyoto Station — a estação Kintetsu-Nara deixa você a ~5 min a pé do Parque dos Cervos. Ordem sem zigue-zague (economiza ~3 km): faça Todai-ji (09:30, ¥ 800) → siga pela trilha interna do parque direto para Kasuga Taisha (11:30) → desça para a Sanjo-dori para almoço + Nakatanidou (13:30) → volte a pé para a estação Kintetsu-Nara (horário-alvo 15:45–16:00; escurece ~16:45).",
  "notaExcel": null,
  "koyo": "Meio do pico em Nara.",
  "food": 4500,
  "transp": 2000,
  "ingressos": 800,
  "hotelYen": 9400,
  "compras": 0,
  "dinheiro": 4000,
  "reservas": [],
  "cron": [
   {
    "h": "07:30",
    "a": "Café em konbini (sábado 06/11 — sair cedo)",
    "como": "Como é sábado, embarcar às 08:30 evita o pico de excursões no Todai-ji.",
    "mapNome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
    "coords": [
     35.0023,
     135.7589
    ]
   },
   {
    "h": "08:30",
    "a": "Kintetsu Nara Line (Express) Quioto → Kintetsu-Nara (~45 min)",
    "como": "Na Kyoto Station, siga as placas da Kintetsu Railway e pegue a Kintetsu Nara Line (Express ~45 min, aceita Suica direto na catraca, sem precisar de bilhete Limited Express). A estação Kintetsu-Nara deixa você a apenas ~5 min a pé do Parque de Nara e da Sanjo-dori.",
    "mapNome": "Estação Kintetsu-Nara",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kintetsu-Nara+Station+Nara",
    "coords": [
     34.6841,
     135.828
    ]
   },
   {
    "h": "09:30",
    "a": "Parque dos Cervos + Todai-ji (Grande Buda)",
    "como": "Saindo da estação Kintetsu-Nara, caminhe ~20 min (1,5 km) pelo Parque dos Cervos até o Todai-ji (horário de novembro: 08:00–17:00; ingresso ¥ 800 em dinheiro). Compre biscoitos shika-senbei (¥ 200) se quiser interagir, mas esconda mapas e sacolas de papel.",
    "mapNome": "Todai-ji",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Todai-ji+Nara",
    "coords": [
     34.689,
     135.8398
    ]
   },
   {
    "h": "11:30",
    "a": "Trilha interna do parque → Santuário Kasuga Taisha (sem zigue-zague)",
    "como": "Do Todai-ji, siga direto pela trilha arborizada ao sul (~15–20 min a pé, passando perto do Nigatsu-do/floresta) até o Kasuga Taisha (em nov: 07:00–17:00; área paga fecha 16:00, ¥ 700; área externa com lanternas grátis). Evita ir e voltar duas vezes pela Sanjo-dori.",
    "mapNome": "Kasuga Taisha",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kasuga+Taisha+Nara",
    "coords": [
     34.6814,
     135.8484
    ]
   },
   {
    "h": "13:30",
    "a": "Descida para Sanjo-dori: Almoço + Nakatanidou (mochi batido na hora)",
    "como": "Desça pelo caminho de lanternas rumo à rua comercial Sanjo-dori (~20 min a pé). Almoce nos restaurantes da avenida (já após o pico das 12:30) e prove o yomogi mochi fresco do Nakatanidou (~¥ 200/un em dinheiro).",
    "mapNome": "Nakatanidou (Mochi Nara)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Nakatanidou+Nara",
    "coords": [
     34.6821,
     135.8295
    ]
   },
   {
    "h": "15:45",
    "a": "Retorno Kintetsu-Nara → Quioto (horário-alvo: 16:00)",
    "como": "Do Nakatanidou até a estação Kintetsu-Nara são apenas ~5 min a pé. Embarque no próximo Express para Kyoto Station (horário-alvo 16:00; confirmar painel na estação).",
    "mapNome": "Estação Kintetsu-Nara",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kintetsu-Nara+Station+Nara",
    "coords": [
     34.6841,
     135.828
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Nara Park",
    "url": "https://www.google.com/maps/search/?api=1&query=Nara+Park+Nara"
   },
   {
    "nome": "Todai-ji",
    "url": "https://www.google.com/maps/search/?api=1&query=Todai-ji+Nara"
   },
   {
    "nome": "Nakatanidou (Mochi Nara)",
    "url": "https://www.google.com/maps/search/?api=1&query=Nakatanidou+Nara"
   },
   {
    "nome": "Kasuga Taisha",
    "url": "https://www.google.com/maps/search/?api=1&query=Kasuga+Taisha+Nara"
   }
  ],
  "plataforma": "Kintetsu Nara Line",
  "saidaEstacao": "Kintetsu-Nara: Saída 1 ou 2 (~5 min a pé da Sanjo-dori, Nakatanidou e Parque de Nara / Todai-ji).",
  "stationBanner": {
   "saida": "Kintetsu-Nara: Saída 1 ou 2 (~5 min a pé pela Sanjo-dori até Nakatanidou e Parque de Nara)",
   "lockers": "Coin Lockers na Estação Kintetsu-Nara (aceitam Suica) se comprar lembrancinhas",
   "trem": "Metrô Shijo → Kyoto Station (~4 min) + Kintetsu Nara Line EXPRESS (~45 min, aceita Suica) → Kintetsu-Nara"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (07:30)",
    "detalhe": "Café rápido antes do trem das 08:30.",
    "horario": "07:30",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Lanche & Almoço",
    "local": "Nakatanidou (Mochi) + Sanjo-dori (Nara)",
    "detalhe": "Mochi de artemísia fresco + udon/donburi na avenida principal.",
    "horario": "10:00–19:00 (confirmar horário local)",
    "pagamento": "Dinheiro (Nakatanidou)",
    "url": "https://www.google.com/maps/search/?api=1&query=Nakatanidou+Nara"
   },
   {
    "turno": "Jantar",
    "local": "Quioto (Katsukura ou depachika Kyoto Station)",
    "detalhe": "Na chegada à Kyoto Station (~17:00), ótimo momento para jantar antes de pegar o metrô.",
    "horario": "17:00–20:30",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Katsukura+Tonkatsu+Kyoto"
   }
  ],
  "rotaGuia": "Use a Kintetsu Nara Line (Express, aceita Suica) até Kintetsu-Nara. Faça o circuito contínuo sem voltar pelo mesmo caminho: Todai-ji → trilha interna até Kasuga Taisha → descida pela Sanjo-dori (almoço + Nakatanidou) → retorno na estação às ~15:45–16:00."
 },
 {
  "dia": 15,
  "base": "Quioto",
  "foco": "Quioto — Lavanderia + Takkyubin → Osaka + Kiyomizu-dera & Kodai-ji (Noite)",
  "risco": "baixo",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
  "hotelEnd": "160 Dojisyacho, Shimogyo-ku, Kyoto 600-8421",
  "transporte": "Metrô Karasuma (Shijo → Marutamachi) + táxi/ônibus → Kiyomizu-dera & Higashiyama + envio Takkyubin para Osaka (Sotetsu Fresa Inn Osaka-Namba)",
  "horarios": "Lavanderia/Takkyubin manhã · Almoço 11:30 · Palácio 12:30 · Kiyomizu-dera 14:00 · Kodai-ji 17:30",
  "atrHorarios": "Palácio Imperial: fecha 16:00 (última entrada 15:20) · Kiyomizu-dera: 06:00–18:00 (noturno só pós-20/11) · Kodai-ji iluminação outono: 17:00–22:00 (última entrada 21:30; ¥ 800, ref. 2026: 23/10–13/12 — confirmar 2027)",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço leve · Jantar: livre",
  "pagamento": "Mix (dinheiro e IC card).",
  "passes": "IC card.",
  "planoB": "Se chuva forte à tarde: manter lavanderia + Takkyubin e trocar Kiyomizu-dera por cafés/galerias perto de Shijo.",
  "cortar": "Palácio Imperial (se atrasar na lavanderia/almoço) ou subida a Kiyomizu-dera se houver chuva forte.",
  "manter": "Lavar roupas (ciclo 2), despachar a mala grande para o Sotetsu Fresa Inn Osaka-Namba, Kiyomizu-dera/Higashiyama às 14:00 e iluminação noturna no Kodai-ji (¥ 800).",
  "dica": "Lavanderia (~¥ 500–800) + Takkyubin (~¥ 2.500) pela manhã para o Sotetsu Fresa Inn Osaka-Namba (confirmar recebimento por e-mail). À tarde, após o almoço e caminhada leve no Palácio Imperial de Quioto (grátis, fecha às 16:00), siga de táxi (~15 min) até a base do Kiyomizu-dera (¥ 500) às ~14:00 (evitando o pior pico de domingo às 15:30) e desça pelas ladeiras históricas de Sannenzaka, Ninenzaka e Higashiyama até Gion ao entardecer (~16:45). Encaixe perfeito no fim da tarde: descendo de Kiyomizu-dera/Sannenzaka/Ninenzaka rumo a Gion, entre no Templo Kodai-ji às ~17:30 para a iluminação especial de outono com o reflexo espelhado no lago Garyo-ike (ref. 2026: 23/10–13/12, 17:00–22:00, última entrada 21:30, ¥ 800 — confirmar datas oficiais 2027 perto da viagem; Kiyomizu-dera e Eikando só iluminam após 20/11).",
  "notaExcel": "Despachar mala grande de Quioto para Osaka via Takkyubin.",
  "koyo": "Folhagens na varanda do Kiyomizu-dera + reflexo espelhado iluminado no lago Garyo-ike do Kodai-ji (ref. 2026: 23/10–13/12; Kiyomizu-dera e Eikando só iluminam pós-20/11).",
  "food": 4000,
  "transp": 4200,
  "ingressos": 1300,
  "hotelYen": 9400,
  "compras": 0,
  "dinheiro": 2500,
  "reservas": [
   {
    "item": "Takkyubin — mala de Quioto para Osaka",
    "canal": "Recepção hotel / Yamato",
    "url": "https://www.kuronekoyamato.co.jp/ytc/en/send/services/takkyubin/",
    "prazo": "Véspera ou manhã do Dia 15",
    "urgencia": "alta",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "09:00",
    "a": "Lavanderia (coin laundry ~¥ 500–800) — ciclo 2",
    "como": "Lave e seque as roupas da semana 2 no hotel pela manhã antes de fechar a mala.",
    "mapNome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
    "coords": [
     35.0023,
     135.7589
    ]
   },
   {
    "h": "11:00",
    "a": "Despachar mala grande via Takkyubin → Osaka (~¥ 2.500)",
    "como": "Entregue a mala grande na recepção do hotel para envio Yamato Takkyubin ao Sotetsu Fresa Inn Osaka-Namba (deixe mochila com troca para 1 noite).",
    "mapNome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
    "coords": [
     35.0023,
     135.7589
    ]
   },
   {
    "h": "12:30",
    "a": "Almoço cedo (11:30) + Palácio Imperial de Quioto (opcional · grátis)",
    "como": "Almoce cedo às 11:30 perto de Karasuma. O Palácio Imperial (Metrô Karasuma até Marutamachi ~5 min; 09:00–16:00, últ. 15:20, aberto aos domingos) é OPCIONAL: entre apenas se já estiver no portão até 12:30 (o circuito de sentido único leva ~45–60 min). Se atrasar, corte o Palácio para não perder o horário das 14:00 no Kiyomizu-dera.",
    "mapNome": "Palácio Imperial de Quioto (Grátis)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kyoto+Imperial+Palace",
    "coords": [
     35.0254,
     135.7621
    ]
   },
   {
    "h": "14:00",
    "a": "Táxi → Kiyomizu-dera (14:00, antes do pico) + Sannenzaka / Ninenzaka / Higashiyama",
    "como": "Do Palácio Imperial, pegue táxi (~15 min; transporte do dia ajustado p/ ¥ 3.500 cobrindo Takkyubin + metrô + táxi) até a base do Kiyomizu-dera (¥ 500; chegar às 14:00 evita o pior pico de domingo às 15:30; pôr do sol ~16:55). Desça a pé por Sannenzaka, Ninenzaka e Higashiyama.",
    "mapNome": "Kiyomizu-dera (Quioto)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kiyomizu-dera+Kyoto",
    "coords": [
     34.9949,
     135.785
    ]
   },
   {
    "h": "17:30",
    "a": "Iluminação Noturna de Outono — Templo Kodai-ji (¥ 800 · lago Garyo-ike)",
    "como": "No meio da descida entre Ninenzaka e Gion, o Kodai-ji acende os jardins e projeta luzes sobre o lago Garyo-ike (horário ref. 2026: 17:00–22:00, última entrada 21:30; ¥ 800 no portão — confirmar calendário 2027). De lá, siga a pé ~10 min até Gion.",
    "mapNome": "Templo Kodai-ji (Quioto)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kodai-ji+Temple+Kyoto",
    "coords": [
     35.0007,
     135.7812
    ]
   },
   {
    "h": "19:30",
    "a": "Jantar de despedida de Quioto",
    "como": "Retorno a pé de Higashiyama/Gion até o eixo Shijo Karasuma (~15–20 min), jantar de despedida e organização da mochila para check-out amanhã.",
    "mapNome": "Men-ya Inoichi (Ramen — Quioto)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Men-ya+Inoichi+Kyoto",
    "coords": [
     35.0005,
     135.7634
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
    "url": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto"
   },
   {
    "nome": "Palácio Imperial de Quioto (Grátis)",
    "url": "https://www.google.com/maps/search/?api=1&query=Kyoto+Imperial+Palace"
   },
   {
    "nome": "Kiyomizu-dera (Quioto)",
    "url": "https://www.google.com/maps/search/?api=1&query=Kiyomizu-dera+Kyoto"
   },
   {
    "nome": "Sannenzaka & Ninenzaka (Higashiyama)",
    "url": "https://www.google.com/maps/search/?api=1&query=Sannenzaka+Ninenzaka+Kyoto"
   },
   {
    "nome": "Templo Kodai-ji (Iluminação Noturna)",
    "url": "https://www.google.com/maps/search/?api=1&query=Kodai-ji+Temple+Kyoto"
   }
  ],
  "plataforma": "Quioto + Takkyubin",
  "saidaEstacao": "Eixo Shijo-Karasuma / Kyoto Station (coin lockers disponíveis na estação caso precise).",
  "stationBanner": {
   "saida": "Metrô Marutamachi (Palácio Imperial) · Eixo Kiyomizu-dera / Higashiyama → retorno a pé por Gion",
   "lockers": "Não precisa de locker: mala grande vai direto da recepção para Osaka via Takkyubin",
   "trem": "Metrô Karasuma (Shijo → Marutamachi, ~5 min) + táxi/ônibus → Kiyomizu-dera"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (09:00)",
    "detalhe": "Manhã calma sem despertador cedo.",
    "horario": "09:00",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Men-ya Inoichi ou restaurante próximo a Karasuma",
    "detalhe": "Almoçar cedo às 11:30 para entrar no Palácio às 12:30 e no Kiyomizu-dera às 14:00.",
    "horario": "11:30–14:30 (confirmar horário local)",
    "pagamento": "Dinheiro / Cartão",
    "url": "https://www.google.com/maps/search/?api=1&query=Men-ya+Inoichi+Kyoto"
   },
   {
    "turno": "Jantar",
    "local": "Livre no eixo Shijo / Pontocho",
    "detalhe": "Última noite em Quioto em ritmo tranquilo.",
    "horario": "19:00",
    "pagamento": "Cartão / Dinheiro",
    "url": ""
   }
  ],
  "rotaGuia": "Você ainda dorme em Quioto. Despache a mala pela manhã para o Sotetsu Fresa Inn Osaka-Namba (com troca para 1 noite na mochila). À tarde, combine o Palácio Imperial com a subida ao Kiyomizu-dera às 14:00 (antes do pico de domingo), desça por Sannenzaka/Ninenzaka e feche com a iluminação noturna do Kodai-ji antes de seguir para Gion."
 },
 {
  "dia": 16,
  "base": "Osaka",
  "foco": "JR Special Rapid Quioto → Osaka (ativar Area Pass) + Check-in",
  "risco": "baixo",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Osaka-Namba",
  "hotelEnd": "1-6-5 Nambanaka, Naniwa-ku, Osaka 556-0011",
  "transporte": "JR Special Rapid (Shin-Kaisoku) Kyoto → Osaka (~30 min, ativando o Kansai-Hiroshima Area Pass) + Metrô Midosuji Line até Namba",
  "horarios": "Saída ~10:00 · Deixar mochila Namba ~12:00 · Check-in quarto 15:00",
  "atrHorarios": "Namba / arredores: livre",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço: Namba · Jantar: leve",
  "pagamento": "Cartão + IC card.",
  "passes": "Ativar Kansai-Hiroshima Area Pass (5 dias consecutivos, ¥ 17.000): cobre D16 (Quioto→Osaka), D17 (USJ), D18 (Osaka leve), D19 (Hiroshima+Miyajima) e D20 (Castelo de Himeji).",
  "planoB": "Check-in e descanso antes do USJ.",
  "cortar": "Caminhada longa.",
  "manter": "Chegar com calma ao Sotetsu Fresa Inn Osaka-Namba e poupar pernas para o USJ.",
  "dica": "Retire e ative o Kansai-Hiroshima Area Pass (5 dias consecutivos, planejado para D16–D20; preço sujeito a alteração) no balcão JR West da Kyoto Station fora do horário de pico. O passe cobre trens JR elegíveis, não o metrô Midosuji (use cartão IC ou bilhete separado até Namba). Em Namba, use a Saída 7 (1 min a pé) ou Saída 5 com escada rolante (2 min) para chegar rápido ao Sotetsu Fresa Inn Osaka-Namba. Regra JR West Online: a compra direta abre 1 mês antes (08/10/2027 às 10:00 JST) e exige cartão físico com número impresso na retirada na estação (cartões virtuais ou sem número não são aceitos). Transporte ajustado p/ ¥ 17.500 (Passe ¥ 17.000 + metrôs ¥ 460).",
  "notaExcel": "Base 3: Sotetsu Fresa Inn Osaka-Namba (5 noites).",
  "koyo": null,
  "food": 4000,
  "transp": 17500,
  "ingressos": 0,
  "hotelYen": 8700,
  "compras": 0,
  "dinheiro": 2500,
  "reservas": [
   {
    "item": "Kansai-Hiroshima Area Pass (ativar no D16 — vale D16 a D20)",
    "canal": "JR West Online",
    "url": "https://www.westjr.co.jp/global/en/ticket/pass/kansai_hiroshima/",
    "prazo": "Abre 1 mês antes (08/10/2027 10:00 JST) · exige cartão físico com número impresso na retirada",
    "urgencia": "alta",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "08:30",
    "a": "Café, check-out e retirada/ativação do Kansai-Hiroshima Area Pass",
    "como": "Vá à Kyoto Station (Metrô Shijo → Kyoto, ~4 min) e troque/ative o Kansai-Hiroshima Area Pass (5 dias consecutivos: D16–D20; preço sujeito a alteração) no balcão/máquina JR West com passaporte físico.",
    "mapNome": "Estação de Quioto (JR Ticket Office)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kyoto+Station",
    "coords": [
     34.9858,
     135.7588
    ]
   },
   {
    "h": "10:00",
    "a": "JR Special Rapid (Shin-Kaisoku) Quioto → Osaka (~30 min)",
    "como": "Passe na catraca JR com o Area Pass e pegue o trem JR Special Rapid (plataformas 4–5) direto até Osaka Station (~30 min). Depois pegue o Metrô Midosuji Line (usar Suica, ~8 min) até Namba.",
    "mapNome": "Estação Namba (Saídas 7 / 5)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Namba+Station+Osaka",
    "coords": [
     34.6666,
     135.5003
    ]
   },
   {
    "h": "12:00",
    "a": "Deixar mochila na recepção do Sotetsu Fresa Inn Osaka-Namba (check-in oficial do quarto às 15:00) + conferir mala Takkyubin",
    "como": "Use a Saída 7 de Namba (1 min a pé) ou Saída 5 (com escada rolante, 2 min) até o hotel em Nambanaka 1-6-5 (recepção no 2º andar). Check-in oficial do quarto às 15:00; às 12:00 deixe a mochila e confirme a chegada da mala enviada de Quioto.",
    "mapNome": "Sotetsu Fresa Inn Osaka-Namba",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Osaka-Namba+1-6-5+Nambanaka+Osaka",
    "coords": [
     34.6648,
     135.4998
    ]
   },
   {
    "h": "14:00",
    "a": "Descanso leve em Namba para poupar pernas antes do USJ",
    "como": "Caminhada curta pela galeria coberta de Namba/Dotonbori e compra de snacks/isotônico no konbini para o parque amanhã.",
    "mapNome": "Namba / Dotonbori",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Dotonbori+Namba+Osaka",
    "coords": [
     34.6687,
     135.5013
    ]
   },
   {
    "h": "19:00",
    "a": "Jantar leve em Namba (Rikuro Ojisan / Takoyaki Wanaka / Mizuno)",
    "como": "Tudo a 3–6 min a pé do hotel em Namba/Dotonbori. Dormir cedo para acordar às 06:00 no dia do USJ.",
    "mapNome": "Takoyaki Wanaka (Namba)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Takoyaki+Wanaka+Namba+Osaka",
    "coords": [
     34.6652,
     135.503
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Sotetsu Fresa Inn Osaka-Namba",
    "url": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Osaka-Namba+1-6-5+Nambanaka+Osaka"
   },
   {
    "nome": "Namba / Dotonbori",
    "url": "https://www.google.com/maps/search/?api=1&query=Dotonbori+Namba+Osaka"
   }
  ],
  "plataforma": "JR Special Rapid (Pass D16–D20)",
  "saidaEstacao": "Estação Namba: Saída 7 (1 min a pé) ou Saída 5 com escada rolante (2 min) · Nankai Namba North Exit (2 min).",
  "stationBanner": {
   "saida": "Estação Namba: Saída 7 (1 min) / Saída 5 com escada rolante (2 min) — Sotetsu Fresa Inn Osaka-Namba",
   "lockers": "Coin Lockers na Estação Namba / Osaka Station (aceitam Suica) se chegar antes do check-in",
   "trem": "JR Special Rapid (Kyoto → Osaka, ~30 min, ativar Area Pass) + Metrô Midosuji (→ Namba, ~8 min)"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (Quioto, 08:30)",
    "detalhe": "Antes do check-out.",
    "horario": "08:30",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Namba / Dotonbori (chegada em Osaka)",
    "detalhe": "Ramen, donburi ou okonomiyaki perto do hotel.",
    "horario": "12:30",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Dotonbori+Namba+Osaka"
   },
   {
    "turno": "Jantar & Doce",
    "local": "Takoyaki Wanaka + Rikuro Ojisan Cheesecake (Namba)",
    "detalhe": "Levar o cheesecake fofo do Rikuro Ojisan também para o café da manhã antes do USJ.",
    "horario": "18:30–21:00 (confirmar horário local)",
    "pagamento": "Dinheiro / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Rikuro+Ojisan+Namba+Osaka"
   }
  ],
  "rotaGuia": "O passe de 5 dias está planejado de D16 a D20 para trechos JR elegíveis. O metrô Midosuji até Namba é separado e pode ser pago com IC; valide preço e cobertura do passe antes da compra."
 },
 {
  "dia": 17,
  "base": "Osaka",
  "foco": "Universal Studios Japan (USJ)",
  "risco": "alto",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Osaka-Namba",
  "hotelEnd": "1-6-5 Nambanaka, Naniwa-ku, Osaka 556-0011",
  "transporte": "Kintetsu/Hanshin Namba Line (Osaka-Namba → Nishikujo; tarifa separada) + JR Yumesaki Line (Nishikujo → Universal City; passe elegível)",
  "horarios": "Catraca 06:45–07:45 · Entrada 08:00 · Almoço 12:00 · Encerramento ~21:00",
  "atrHorarios": "USJ: 08:00–21:00 (portões costumam abrir 30–60 min antes do horário divulgado)",
  "refeicoes": "Café: konbini · Almoço: Kinopio's Cafe às 10:30 (antes de sair do Nintendo World) ou Three Broomsticks às 12:00 · Jantar: CityWalk/Namba",
  "pagamento": "Cartão + Suica.",
  "passes": "IC card + Area Timed Entry Ticket gratuito no app USJ (se necessário).",
  "planoB": "Se alguma fila Single Rider fechar temporariamente por lotação, alternar para Space Fantasy ou shows.",
  "cortar": "CityWalk longo após o parque.",
  "manter": "Chegar 1h–1h30 antes da abertura (06:45–07:45), ir direto para fila Standby de Mine Cart Madness (Donkey Kong) no Rope Drop das 08:00 e usar Single Rider nas demais atrações elegíveis + Compeed.",
  "dica": "Estratégia USJ para 2 adultos sem Express Pass (3ª feira 09/11, dia de semana comum): chegue 1h a 1h30 antes da abertura oficial (06:45–07:45; portões costumam abrir 30 a 60 min antes) com os ingressos cadastrados no app oficial da USJ. Ao passar a catraca às 08:00, vá rápido ao Super Nintendo World antes do controle ativar (se já ativo, pegue o Area Timed Entry Ticket gratuito no app). Ajuste crítico em Donkey Kong: como os carrinhos de Mine Cart Madness têm layout 2×2 (4 lugares), sobram poucos assentos avulsos e a fila Single Rider costuma andar quase igual à comum ou fechar cedo — faça Mine Cart Madness na fila STANDBY logo no Rope Drop (08:00) e use Single Rider em Mario Kart e no restante do parque! Lista completa das 9 atrações com Single Rider na USJ: 1) Mine Cart Madness, 2) Mario Kart: Koopa's Challenge, 3) Harry Potter and the Forbidden Journey, 4) The Flying Dinosaur, 5) Jurassic Park – The Ride, 6) Hollywood Dream – The Ride (só para frente; Backdrop não tem), 7) Space Fantasy – The Ride, 8) Despicable Me: Minion Mayhem e 9) JAWS. Bateria: Modo de Baixo Consumo + power bank (10k–20k mAh). Regra de almoço: NÃO há reentrada no Super Nintendo World; só almoce no Kinopio's Cafe se o QR das 08:15 liberar janela antes das 11:00 — caso contrário, pule e almoce no Three Broomsticks (12:00) para não ficar preso na área.",
  "notaExcel": null,
  "koyo": null,
  "food": 5000,
  "transp": 500,
  "ingressos": 10900,
  "hotelYen": 8700,
  "compras": 0,
  "dinheiro": 4000,
  "reservas": [
   {
    "item": "USJ Studio Pass (09/11/2027) — sem Express Pass (dia de semana + Single Rider)",
    "canal": "Universal Studios Japan",
    "url": "https://www.usj.co.jp/web/en/us/tickets",
    "prazo": "Abre ~09/09/2027 (2 meses antes — preço dinâmico)",
    "urgencia": "critica",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "06:00",
    "a": "Café konbini + Compeed preventivo + ingressos no app oficial da USJ",
    "como": "Deixe os 2 Studio Pass já cadastrados no app oficial da USJ. Leve power bank, água/isotônico, snacks do konbini e tênis amaciado.",
    "mapNome": "Sotetsu Fresa Inn Osaka-Namba",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Osaka-Namba+1-6-5+Nambanaka+Osaka",
    "coords": [
     34.6648,
     135.4998
    ]
   },
   {
    "h": "06:45",
    "a": "Chegada na fila da catraca da USJ (06:45–07:45 · 1h a 1h30 antes)",
    "como": "Pegue Hanshin Namba até Nishikujo (~10 min, Suica) + JR Yumesaki Line até Universal City (~5 min, coberto pelo Kansai-Hiroshima Area Pass). A USJ costuma abrir os portões 30 a 60 minutos antes do horário divulgado no site.",
    "mapNome": "Estação Universal City",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Universal+City+Station+Osaka",
    "coords": [
     34.668,
     135.4388
    ]
   },
   {
    "h": "08:00",
    "a": "Entrada: Corrida para o Super Nintendo World (ou Area Timed Entry Ticket)",
    "como": "Assim que passar pela catraca, vá caminhando rápido direto para o Super Nintendo World (que inclui área do Mario e Donkey Kong Country) antes do controle de acesso ativar. Se o controle já estiver ativo, pegue o Area Timed Entry Ticket gratuito no app oficial na mesma hora.",
    "mapNome": "Super Nintendo World (USJ)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Super+Nintendo+World+Universal+Studios+Japan",
    "coords": [
     34.6658,
     135.4292
    ]
   },
   {
    "h": "08:15",
    "a": "Donkey Kong (Standby no Rope Drop) + Mario Kart (Single Rider) + Kinopio's Cafe (se QR < 11:00)",
    "como": "Dentro do Super Nintendo World: 1) pegue o QR do Kinopio's Cafe na entrada (só almoce lá se o horário liberado for antes das 11:00 — não há reentrada na área após sair); 2) vá direto à fila STANDBY de Mine Cart Madness (carrinhos 2×2 deixam o Single Rider lento ou fechado em picos); 3) na saída, faça Mario Kart: Koopa's Challenge via Single Rider.",
    "mapNome": "Donkey Kong Country (USJ)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Donkey+Kong+Country+Universal+Studios+Japan",
    "coords": [
     34.6664,
     135.4285
    ]
   },
   {
    "h": "10:45",
    "a": "Mundo de Harry Potter: Forbidden Journey + Hippogriff (10:30–12:00)",
    "como": "Siga para The Wizarding World of Harry Potter. Faça Harry Potter and the Forbidden Journey pela fila Single Rider (ATENÇÃO: mochilas precisam ficar nos armários gratuitos obrigatórios logo antes da fila) e encaixe Flight of the Hippogriff.",
    "mapNome": "The Wizarding World of Harry Potter (USJ)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=The+Wizarding+World+of+Harry+Potter+Universal+Studios+Japan",
    "coords": [
     34.6673,
     135.4307
    ]
   },
   {
    "h": "12:00",
    "a": "Almoço Three Broomsticks (se não comeu no Kinopio's) + The Flying Dinosaur Single Rider (12:00–13:30)",
    "como": "Se não almoçou no Kinopio's Cafe antes de sair do Nintendo World, almoce no Three Broomsticks (Harry Potter) às 12:00. Depois, vá a Jurassic Park e faça The Flying Dinosaur via Single Rider (exige bolsos 100% vazios, armários grátis no local).",
    "mapNome": "The Flying Dinosaur (USJ)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=The+Flying+Dinosaur+Universal+Studios+Japan",
    "coords": [
     34.6639,
     135.4309
    ]
   },
   {
    "h": "14:00",
    "a": "Tarde: Minion Mayhem + Hollywood Dream Single Rider (14:00–17:00)",
    "como": "Aproveite a tarde para fazer Despicable Me: Minion Mayhem e Hollywood Dream – The Ride, ambas com fila Single Rider (atenção: apenas na versão para frente; a versão de costas Backdrop não tem Single Rider).",
    "mapNome": "Hollywood Dream - The Ride (USJ)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Hollywood+Dream+The+Ride+Universal+Studios+Japan",
    "coords": [
     34.6665,
     135.4342
    ]
   },
   {
    "h": "17:30",
    "a": "Atrações clássicas, repetições (17:30–Fechamento) e retorno Namba",
    "como": "Faça JAWS (também tem Single Rider) e Space Fantasy – The Ride, onde as filas despencam na última hora de funcionamento. Retorne via JR Yumesaki → Nishikujo → Hanshin Namba (~25 min).",
    "mapNome": "JAWS (Universal Studios Japan)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=JAWS+Universal+Studios+Japan",
    "coords": [
     34.6656,
     135.4326
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Universal Studios Japan (USJ)",
    "url": "https://www.google.com/maps/search/?api=1&query=Universal+Studios+Japan+Osaka"
   }
  ],
  "plataforma": "JR → Universal City",
  "saidaEstacao": "Estação Universal City: saída única integrada ao Universal CityWalk e portão da USJ.",
  "stationBanner": {
   "saida": "Estação Universal City: saída única integrada ao Universal CityWalk e portão da USJ",
   "lockers": "Coin Lockers na saída da Estação Universal City e ao lado dos portões da USJ",
   "trem": "Kintetsu/Hanshin até Nishikujo; baldeação para JR Yumesaki até Universal City."
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / Rikuro Ojisan comprado na véspera",
    "detalhe": "Comer às 06:00 e levar lanches para o parque.",
    "horario": "06:00",
    "pagamento": "Suica",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Kinopio's Cafe (~10:30, antes de sair do Nintendo World) ou Three Broomsticks (~12:00)",
    "detalhe": "NÃO há reentrada no Super Nintendo World: pegue QR do Kinopio's Cafe às 08:15 para almoçar às 10:30 antes de sair, ou almoce no Three Broomsticks (Harry Potter) às 12:00 (~¥ 2.000–2.800).",
    "horario": "10:00–20:00 (confirmar horário local)",
    "pagamento": "Cartão / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Kinopios+Cafe+Universal+Studios+Japan"
   },
   {
    "turno": "Jantar",
    "local": "CityWalk ou Namba na volta",
    "detalhe": "Refeição rápida sem estender compras para descansar as pernas.",
    "horario": "18:00–20:30",
    "pagamento": "Cartão / Dinheiro",
    "url": ""
   }
  ],
  "rotaGuia": "Prefira a conexão Kintetsu/Hanshin Namba → Nishikujo e depois JR Yumesaki → Universal City. O passe cobre o trecho JR elegível, não o trecho privado; use IC nele e confirme a rota do dia."
 },
 {
  "dia": 18,
  "base": "Osaka",
  "foco": "Recuperação pós-USJ + Lavanderia + Namba & Shinsaibashi",
  "risco": "baixo",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Osaka-Namba",
  "hotelEnd": "1-6-5 Nambanaka, Naniwa-ku, Osaka 556-0011",
  "transporte": "A pé em Namba/Dotonbori e metrô curto (Suica)",
  "horarios": "Manhã livre · Lavanderia 10:00 · Compras/passeio tarde · Mizuno 17:45",
  "atrHorarios": "Namba / Shinsaibashi / Pokémon Center Osaka DX: 10:00–20:30 · Mizuno: 11:00–22:00 (chegar 17:45)",
  "refeicoes": "Café: konbini / padaria local · Almoço: Namba / Shinsaibashi · Jantar: Mizuno Okonomiyaki (17:45)",
  "pagamento": "Cartão em JPY (Tax-Free pós-KIX) + dinheiro / Suica.",
  "passes": "IC card (Suica) — Area Pass em pausa de recuperação antes de Hiroshima (D19) e Himeji (D20).",
  "planoB": "Se chover: galerias 100% cobertas de Namba Walk, Shinsaibashi-suji, Daimaru e BicCamera Namba.",
  "cortar": "Qualquer bate-volta ou deslocamento longo (Castelo de Himeji movido para D20).",
  "manter": "Descanso real pós-USJ, lavanderia ciclo 3, compras leves (Namba/Shinsaibashi) e sono cedo antes de Hiroshima (D19).",
  "dica": "Inversão estratégica D18 ↔ D20: quebra a sequência de 3 madrugadas pesadas (D17 USJ → D19 Hiroshima → D20 Himeji no último dia do Area Pass). Acorde sem pressa, rode a lavanderia ciclo 3 (~¥ 500–800) às 10:00, explore Namba/Shinsaibashi (Pokémon Center Osaka DX, Grand-Back/Foel 2L–6L, Don Quijote, Cremia) e jante cedo no Okonomiyaki Mizuno às 17:45 para evitar 40–60 min de fila antes de acordar às 06:00 para Hiroshima. A partir de hoje, recarregue o Welcome Suica apenas de ¥ 500 em ¥ 500 para zerar em KIX. Compras Tax-Free: use conta global em JPY (recibo único, sem saco lacrado, reembolso pós-KIX).",
  "notaExcel": null,
  "koyo": null,
  "food": 4000,
  "transp": 1300,
  "ingressos": 0,
  "hotelYen": 8700,
  "compras": 12000,
  "dinheiro": 2500,
  "reservas": [],
  "cron": [
   {
    "h": "10:00",
    "a": "Acordar sem pressa + Lavanderia coin laundry no hotel (ciclo 3)",
    "como": "Recupere as pernas após a maratona do USJ (D17). Coloque as roupas na lavadora+secadora do Sotetsu Fresa Inn Osaka-Namba (~¥ 500–800) enquanto toma café em konbini/padaria próxima.",
    "mapNome": "Sotetsu Fresa Inn Osaka-Namba",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Osaka-Namba+1-6-5+Nambanaka+Osaka",
    "coords": [
     34.6648,
     135.4998
    ]
   },
   {
    "h": "12:30",
    "a": "Almoço em Namba / Shinsaibashi (Kushikatsu Daruma ou praça Daimaru)",
    "como": "Almoço tranquilo em Namba/Dotonbori (Kushikatsu Daruma: nunca mergulhe o espeto duas vezes no molho compartilhado) ou nas praças gastronômicas do Daimaru Shinsaibashi.",
    "mapNome": "Kushikatsu Daruma Namba",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kushikatsu+Daruma+Namba+Osaka",
    "coords": [
     34.666,
     135.5025
    ]
   },
   {
    "h": "14:30",
    "a": "Compras leves (Shinsaibashi, Pokémon Center Osaka DX, Don Quijote) + Cremia Soft Serve",
    "como": "Caminhe pela galeria coberta Shinsaibashi-suji: Pokémon Center Osaka DX (Daimaru 9F), ABC-MART Grand Stage Shinsaibashi, Grand-Back/Foel (2L–6L) ou Don Quijote. Prove o sorvete Cremia em Dotonbori (~¥ 600–800). Tax-Free: pague em conta global em JPY e mantenha embalagens originais.",
    "mapNome": "Shinsaibashi-suji / Cremia Dotonbori",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Shinsaibashi-suji+Shopping+Street+Osaka",
    "coords": [
     34.6725,
     135.5014
    ]
   },
   {
    "h": "17:45",
    "a": "Jantar cedo no Okonomiyaki Mizuno (Dotonbori) e dormir cedo p/ Hiroshima",
    "como": "Chegar às 17:45–18:00 no Mizuno evita a fila de 40–60 min das 19:30. Prove o okonomiyaki estilo Osaka (diferente do estilo Hiroshima amanhã) e volte cedo para dormir antes de sair às 06:30 no D19.",
    "mapNome": "Mizuno Okonomiyaki (Dotonbori)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Mizuno+Okonomiyaki+Dotonbori+Osaka",
    "coords": [
     34.6685,
     135.5023
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Sotetsu Fresa Inn Osaka-Namba",
    "url": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Osaka-Namba+1-6-5+Nambanaka+Osaka"
   },
   {
    "nome": "Kushikatsu Daruma Namba",
    "url": "https://www.google.com/maps/search/?api=1&query=Kushikatsu+Daruma+Namba+Osaka"
   },
   {
    "nome": "Shinsaibashi-suji Shopping Street",
    "url": "https://www.google.com/maps/search/?api=1&query=Shinsaibashi-suji+Shopping+Street+Osaka"
   },
   {
    "nome": "Pokémon Center Osaka DX (Shinsaibashi)",
    "url": "https://www.google.com/maps/search/?api=1&query=Pokemon+Center+Osaka+DX+Daimaru+Shinsaibashi"
   },
   {
    "nome": "Cremia Soft Serve (Dotonbori — Osaka)",
    "url": "https://www.google.com/maps/search/?api=1&query=Cremia+Dotonbori+Osaka"
   },
   {
    "nome": "Mizuno Okonomiyaki (Dotonbori — Osaka)",
    "url": "https://www.google.com/maps/search/?api=1&query=Mizuno+Okonomiyaki+Dotonbori+Osaka"
   },
   {
    "nome": "Don Quijote Dotonbori",
    "url": "https://www.google.com/maps/search/?api=1&query=Don+Quijote+Dotonbori+Osaka"
   },
   {
    "nome": "Nintendo OSAKA (Umeda — opcional)",
    "url": "https://www.google.com/maps/search/?api=1&query=Nintendo+OSAKA+Daimaru+Umeda"
   }
  ],
  "plataforma": "Namba / Shinsaibashi (a pé)",
  "saidaEstacao": "Estação Namba: Saídas 7 / 5 · Shinsaibashi-suji coberta a 8 min a pé.",
  "stationBanner": {
   "saida": "Estação Namba Saída 7 (1 min) / Saída 5 (2 min) · galerias cobertas de Namba e Shinsaibashi",
   "lockers": "Hotel a poucos minutos a pé — guarde as compras direto no quarto antes do jantar",
   "trem": "Dia 100% a pé em Namba/Dotonbori ou metrô Midosuji curto (Suica)"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (Namba, 10:00)",
    "detalhe": "Manhã sem pressa enquanto roda a lavanderia.",
    "horario": "10:00",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Kushikatsu Daruma ou Daimaru Shinsaibashi",
    "detalhe": "Espetinhos empanados típicos de Osaka ou praça gastronômica coberta (~¥ 1.500–2.500).",
    "horario": "12:30",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Kushikatsu+Daruma+Namba+Osaka"
   },
   {
    "turno": "Sobremesa (15:30)",
    "local": "Cremia Soft Serve (Dotonbori)",
    "detalhe": "Soft-serve ultra cremoso com casquinha langue de chat (~¥ 600–800).",
    "horario": "11:00–22:00 (confirmar horário local)",
    "pagamento": "Dinheiro / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Cremia+Dotonbori+Osaka"
   },
   {
    "turno": "Jantar",
    "local": "Mizuno Okonomiyaki (Dotonbori)",
    "detalhe": "Chegar às 17:45–18:00 para evitar fila de 40–60 min antes do dia longo de Hiroshima (~¥ 1.500–2.200).",
    "horario": "17:45 (aberto 11:00–22:00)",
    "pagamento": "Dinheiro / Cartão",
    "url": "https://www.google.com/maps/search/?api=1&query=Mizuno+Okonomiyaki+Dotonbori+Osaka"
   }
  ],
  "rotaGuia": "Dia de recuperação real entre o USJ (D17) e Hiroshima (D19): tudo a pé entre Namba, Shinsaibashi e Dotonbori. O Castelo de Himeji ficou para a manhã do D20 (último dia do Area Pass)."
 },
 {
  "dia": 19,
  "base": "Osaka",
  "foco": "Hiroshima + Miyajima (reversível pela maré + Momijidani Park)",
  "risco": "alto",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Osaka-Namba",
  "hotelEnd": "1-6-5 Nambanaka, Naniwa-ku, Osaka 556-0011",
  "transporte": "Metrô Midosuji (Namba → Shin-Osaka) + Sanyo Shinkansen (~1h20–1h30) → Hiroshima + JR Sanyo Line (~25 min) + Balsa JR (~10 min) até Miyajima",
  "horarios": "Saída ~06:30 · Ordem A (Hiroshima manhã → Miyajima tarde) ou Ordem B (Miyajima manhã → Hiroshima tarde) conforme maré de 11/11/2027 · Volta ~21:00",
  "atrHorarios": "Peace Memorial Museum (set–nov): 07:30–19:00 (últ. 18:30; faixas 07:30–08:30 e 17:30–18:30 exigem reserva online) · Itsukushima (15/10–30/11): 06:30–17:30 · Momijidani Park: 24h grátis",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Almoço: Okonomimura · Jantar: anago-meshi / Osaka",
  "pagamento": "Taxa Miyajima (¥100) e Okonomimura: dinheiro. Passe cobre trens/balsa JR.",
  "passes": "Kansai-Hiroshima Area Pass (5 dias consecutivos; preço atual sujeito a alteração).",
  "planoB": "Se tempo fechar: encurtar Miyajima e retornar mais cedo a Osaka.",
  "cortar": "Trilhas longas em Miyajima ou extras noturnos na volta.",
  "manter": "Museu/Parque da Paz + Otorii/Itsukushima na maré ideal + Momijidani Park (30–40 min, koyo).",
  "dica": "Dia 100% reversível conforme a tábua de marés de 11/11/2027 (o Otorii fica emoldurado pela água na maré alta e acessível a pé na maré baixa): • Ordem A (Hiroshima manhã → Miyajima tarde): Museu da Paz 09:30 → Okonomimura 12:00 → Balsa Miyajima ~13:30–17:45. • Ordem B (Miyajima manhã → Hiroshima tarde): direto p/ Miyajima na chegada (~09:30–13:00) → Okonomimura ~14:00 → Museu/Parque da Paz (set–nov: 07:30–19:00, últ. 18:30; 17:30–18:30 exige reserva online) → volta ~18:30. Bônus de outono em Miyajima: reserve 30–40 min para o Momijidani Park (gratuito, 10 min a pé do Santuário Itsukushima — provável koyo mais intenso de toda a viagem!). Kansai-Hiroshima Area Pass INCLUI os trens Shinkansen Nozomi e Mizuho (além de Sakura, Hikari e Kodama) no trecho Shin-Osaka ↔ Hiroshima (~1h20), o trem JR até Miyajimaguchi e a balsa JR! Bateria: ative o Modo de Baixo Consumo e leve o power bank (10k–20k mAh) carregado na mochila de mão. Ônibus grátis: use o ônibus turístico JR Meipuru-pu em Hiroshima (incluído grátis no Kansai-Hiroshima Area Pass, poupando ¥ 480 do bonde Hiroden). Miyajima: Santuário Itsukushima fecha às 17:30 em nov (¥ 300 + ¥ 100 taxa da ilha = ¥ 600 com Museu ¥ 200). Maré ideal: >250 cm (torii flutuando) ou <100 cm (acesso a pé), evitando 100–250 cm. Alerta visual: o Pagode de 5 andares passa por restauração até 20/11/2027 (Grande Torii está livre).",
  "notaExcel": "Bate-volta mantido a partir de Osaka com Kansai-Hiroshima Area Pass.",
  "koyo": "Provável ponto com folhagem vermelha (koyo) mais intensa de toda a viagem em 11/11 — Momijidani Park (Miyajima, gratuito, 10 min a pé do santuário; reserve 30–40 min).",
  "food": 4500,
  "transp": 1000,
  "ingressos": 600,
  "hotelYen": 8700,
  "compras": 0,
  "dinheiro": 4000,
  "reservas": [],
  "cron": [
   {
    "h": "06:30",
    "a": "Café konbini e Metrô Midosuji (Namba → Shin-Osaka, ~15 min)",
    "como": "Pegue o Metrô Midosuji Line sentido Senri-Chuo (usar Suica, ~15 min) até Shin-Osaka e siga placas azuis/verdes 'Sanyo Shinkansen'.",
    "mapNome": "Estação Shin-Osaka",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Shin-Osaka+Station+Osaka",
    "coords": [
     34.7335,
     135.5003
    ]
   },
   {
    "h": "07:15",
    "a": "Sanyo Shinkansen Shin-Osaka → Hiroshima (~1h25, coberto pelo Passe)",
    "como": "EXCELENTE VANTAGEM: o Kansai-Hiroshima Area Pass INCLUI os trens mais rápidos — Nozomi e Mizuho (além de Sakura, Hikari e Kodama) no trecho Shin-Osaka ↔ Hiroshima (~1h20, saídas a cada 10–15 min)! Passe na catraca JR com o passe e decida na chegada se faz Ordem A (Museu da Paz primeiro) ou Ordem B (seguir direto na JR Sanyo Line p/ Miyajima na maré da manhã).",
    "mapNome": "Estação de Hiroshima",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Hiroshima+Station+Hiroshima",
    "coords": [
     34.3976,
     132.4754
    ]
   },
   {
    "h": "09:30",
    "a": "Ordem A: Peace Memorial Museum (ou Ordem B: Miyajima pela maré da manhã)",
    "como": "Ordem A: pegue o ônibus turístico JR Meipuru-pu na Estação de Hiroshima (GRÁTIS no Kansai-Hiroshima Area Pass — poupa ¥ 480 do bonde Hiroden!) até o Parque/Museu da Paz (set–nov: 07:30–19:00, últ. 18:30; ¥ 200; faixas 07:30–08:30 e 17:30–18:30 exigem reserva online). Ordem B (se a maré ideal >250 cm ou <100 cm for de manhã): siga direto na JR Sanyo Line (~25 min) + Balsa JR (~10 min) para Itsukushima + Momijidani Park e deixe o Museu da Paz para ~14:30–18:00!",
    "mapNome": "Hiroshima Peace Memorial Museum",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Hiroshima+Peace+Memorial+Museum",
    "coords": [
     34.3915,
     132.4521
    ]
   },
   {
    "h": "12:00",
    "a": "Almoço cedo e rápido (Okonomimura ou anago-meshi)",
    "como": "Na Ordem A, faça uma refeição curta no Okonomimura (saia até 12:30 p/ proteger a conexão de 13:15 até Miyajima). Na Ordem B, almoce em Miyajima/Miyajimaguchi ou próximo à Estação de Hiroshima antes de ir ao Museu da Paz.",
    "mapNome": "Okonomimura (Hiroshima)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Okonomimura+Hiroshima",
    "coords": [
     34.3914,
     132.4631
    ]
   },
   {
    "h": "13:15",
    "a": "Ordem A: JR Sanyo Line → Miyajimaguchi + Balsa JR (ou Ordem B: Museu da Paz)",
    "como": "Na Ordem A: pegue JR Sanyo Line sentido Iwakuni até Miyajimaguchi (~25 min) + balsa JR (10 min, no passe; taxa local ¥ 100/pessoa no embarque/Suica). Na Ordem B: retorne de Miyajima ao centro de Hiroshima para visitar o Parque/Museu da Paz à tarde (set–nov abre até 19:00, últ. 18:30; 17:30–18:30 exige reserva online).",
    "mapNome": "Píer Miyajimaguchi (Balsa JR)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=JR+West+Miyajima+Ferry+Miyajimaguchi",
    "coords": [
     34.3122,
     132.3036
    ]
   },
   {
    "h": "14:30",
    "a": "Itsukushima / Otorii (maré) + Momijidani Park (30–40 min · koyo)",
    "como": "Caminhe ~12 min do píer até o Santuário Itsukushima (15/10–30/11: 06:30–17:30, ¥ 300) conforme a maré (>250 cm flutuando ou <100 cm a pé; Pagode de 5 andares em restauração até 20/11/2027, Grande Torii livre). Reserve 30–40 min extras para o Momijidani Park (gratuito, 10 min a pé — provável folhagem vermelha mais intensa de toda a viagem em 11/11). Na Ordem B, este bloco ocorre pela manhã (~09:30–12:30).",
    "mapNome": "Itsukushima & Momijidani Park (Miyajima)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Momijidani+Park+Miyajima",
    "coords": [
     34.296,
     132.3198
    ]
   },
   {
    "h": "18:00",
    "a": "Retorno Balsa JR + Trem + Shinkansen → Osaka (chegada ~21:00)",
    "como": "Trajeto porta a porta leva ~3h: Balsa JR (10 min) + JR Sanyo até Hiroshima (25 min) + Shinkansen Nozomi / Mizuho / Sakura / Hikari até Shin-Osaka (1h20–1h25) + Metrô até Namba (15 min).",
    "mapNome": "Sotetsu Fresa Inn Osaka-Namba",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Osaka-Namba+1-6-5+Nambanaka+Osaka",
    "coords": [
     34.6648,
     135.4998
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Hiroshima Peace Memorial Museum",
    "url": "https://www.google.com/maps/search/?api=1&query=Hiroshima+Peace+Memorial+Museum"
   },
   {
    "nome": "Okonomimura (Hiroshima)",
    "url": "https://www.google.com/maps/search/?api=1&query=Okonomimura+Hiroshima"
   },
   {
    "nome": "Itsukushima Shrine (Miyajima)",
    "url": "https://www.google.com/maps/search/?api=1&query=Itsukushima+Shrine+Miyajima"
   },
   {
    "nome": "Tábua de Marés Miyajima (Site Oficial)",
    "url": "https://www.miyajima.or.jp/english/timetable/tide.html"
   },
   {
    "nome": "Momijidani Park (Miyajima — Koyo)",
    "url": "https://www.google.com/maps/search/?api=1&query=Momijidani+Park+Miyajima"
   }
  ],
  "plataforma": "Sanyo Shinkansen + Ferry",
  "saidaEstacao": "Shin-Osaka: plataformas Sanyo Shinkansen · Miyajimaguchi: saída direta para o píer da JR West Miyajima Ferry.",
  "stationBanner": {
   "saida": "Shin-Osaka: plataformas Sanyo Shinkansen · Miyajimaguchi: saída direta para o píer da balsa JR",
   "lockers": "Mala grande fica no hotel em Osaka; leve apenas mochila leve com power bank e passaporte",
   "trem": "Metrô Midosuji (Namba → Shin-Osaka, ~15 min) + Shinkansen Nozomi/Mizuho/Sakura/Hikari (~1h20) + JR + Balsa JR"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / Shin-Osaka (06:30–07:15)",
    "detalhe": "Comprar café e sanduíche antes de embarcar no Shinkansen.",
    "horario": "06:30",
    "pagamento": "Suica",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Okonomimura (Hiroshima)",
    "detalhe": "Okonomiyaki em camadas com macarrão yakisoba preparado na chapa na sua frente (~¥ 1.000–1.500 (referência)).",
    "horario": "11:00–21:00 (confirmar horário local)",
    "pagamento": "Dinheiro (preferencial)",
    "url": "https://www.google.com/maps/search/?api=1&query=Okonomimura+Hiroshima"
   },
   {
    "turno": "Jantar / Lanche",
    "local": "Anago-meshi (enguia grelhada de Miyajima) ou Estação Hiroshima",
    "detalhe": "Comprar bentô de anago-meshi em Miyajimaguchi/Hiroshima para comer no Shinkansen de volta.",
    "horario": "18:00–19:30",
    "pagamento": "Dinheiro / IC card",
    "url": "https://www.google.com/maps/search/?api=1&query=Hiroshima+Station+Hiroshima"
   }
  ],
  "rotaGuia": "O passe cobre Sanyo Shinkansen (inclusive Nozomi/Mizuho), JR convencional, balsa JR e o ônibus turístico JR Meipuru-pu em Hiroshima (grátis no passe!). Metrô de Osaka é separado. Defina Ordem A ou B pela maré (>250 cm ou <100 cm) e lembre que Itsukushima fecha às 17:30."
 },
 {
  "dia": 20,
  "base": "Osaka",
  "foco": "Castelo de Himeji (manhã no Passe) + Compras finais em Osaka",
  "risco": "medio",
  "tag": null,
  "hotel": "Sotetsu Fresa Inn Osaka-Namba",
  "hotelEnd": "1-6-5 Nambanaka, Naniwa-ku, Osaka 556-0011",
  "transporte": "Metrô Midosuji (Namba → Shin-Osaka, ~15 min) + Sanyo Shinkansen (~30 min, último dia do Area Pass) até Himeji · Tarde a pé em Namba · Sem Takkyubin p/ KIX (mala segue amanhã no Nankai Rapi:t)",
  "horarios": "Saída Namba 07:30 · Himeji 09:00–12:00 · Volta Osaka ~13:00 · Compras tarde · Check-in voo",
  "atrHorarios": "Castelo de Himeji: 09:00–17:00 (últ. 16:00; ¥ 2.500 não-residente / combo c/ Jardim Koko-en ¥ 2.600)",
  "refeicoes": "Café: konbini · Almoço: Namba (Kushikatsu Daruma ou livre) · Jantar: despedida em Dotonbori",
  "pagamento": "Cartão em JPY (Tax-Free pós-KIX) + dinheiro / Suica.",
  "passes": "Último dia do Kansai-Hiroshima Area Pass (cobre Shinkansen Shin-Osaka ↔ Himeji) + Suica (metrô).",
  "planoB": "Se chuva forte ou cansaço pós-Hiroshima: pular Himeji e ficar 100% em Namba/Shinsaibashi (poupa ¥ 2.600) ou caminhar pelo perímetro externo gratuito do Osaka Castle Park (24h; atenção: Nishinomaru Garden é pago, ¥ 300, e de Namba exige caminhada até JR Namba + baldeação em Imamiya ou metrô até Morinomiya).",
  "cortar": "Deslocamentos extras em Osaka após voltar de Himeji.",
  "manter": "Castelo de Himeji + Jardim Koko-en de manhã (combo ¥ 2.600 no último dia do passe, eliminando redundância com o Castelo de Osaka) + compras finais + organizar mala e itens Tax-Free para o Nankai Rapi:t no D21.",
  "dica": "Fechamento inteligente no último dia do Area Pass: saia às 07:30 de Namba para entrar às 09:00 no Castelo de Himeji (castelo original de madeira, 100% coberto via Sanyo Shinkansen ~30 min de Shin-Osaka) + Jardim Koko-en (combo ¥ 2.600 = apenas +¥ 100 sobre o castelo de ¥ 2.500; vale 35 min de outono). Elimina a redundância do Castelo de Osaka (reconstrução em concreto). À tarde: compras finais em Namba/Dotonbori e check-in online do voo (24h antes). SEM Takkyubin para KIX: leve a mala amanhã no Nankai Rapi:t (Nankai Namba a 2 min do hotel, 34–38 min direto até KIX). Tax-Free (recibo único, sem saco lacrado): concentre compras em conta global em JPY, separe itens de uso imediato e mantenha embalagens originais acessíveis para a alfândega em KIX.",
  "notaExcel": null,
  "koyo": null,
  "food": 4500,
  "transp": 1000,
  "ingressos": 2600,
  "hotelYen": 8700,
  "compras": 10000,
  "dinheiro": 3500,
  "reservas": [],
  "cron": [
   {
    "h": "07:30",
    "a": "Saída de Namba → Shin-Osaka + Sanyo Shinkansen → Himeji (último dia do Passe)",
    "como": "Saia às 07:30 (saindo às 08:00 só chega às 09:15–09:30): Metrô Midosuji (Namba → Shin-Osaka, ~15 min, Suica) + Sanyo Shinkansen (~30 min, coberto pelo último dia do Kansai-Hiroshima Area Pass) até Himeji.",
    "mapNome": "Sotetsu Fresa Inn Osaka-Namba",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Osaka-Namba+1-6-5+Nambanaka+Osaka",
    "coords": [
     34.6648,
     135.4998
    ]
   },
   {
    "h": "09:00",
    "a": "Castelo de Himeji + Jardim Koko-en (combo ¥ 2.600)",
    "como": "Caminhe ~15–20 min em linha reta pela avenida Otemae desde a North Exit (09:00–17:00, últ. 16:00). O combo Castelo (¥ 2.500) + Jardim Koko-en custa ¥ 2.600 (apenas +¥ 100 — vale 35 min extras de outono; e-ticket em himejicastle-ticket.jp ou na hora). Elimina a redundância do Castelo de Osaka.",
    "mapNome": "Castelo de Himeji & Jardim Koko-en",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Himeji+Castle+Hyogo",
    "coords": [
     34.8394,
     134.6939
    ]
   },
   {
    "h": "12:30",
    "a": "Retorno a Osaka (~13:00) + Almoço em Namba (Kushikatsu Daruma ou livre)",
    "como": "Volte de Shinkansen de Himeji até Shin-Osaka (~30 min, no Area Pass) + Metrô Midosuji até Namba (~15 min) e almoce sem pressa.",
    "mapNome": "Kushikatsu Daruma Namba",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kushikatsu+Daruma+Namba+Osaka",
    "coords": [
     34.666,
     135.5025
    ]
   },
   {
    "h": "15:00",
    "a": "Compras finais (Don Quijote Dotonbori / BicCamera Namba) + Check-in online do voo",
    "como": "Últimas compras (Tax-Free 2026+: mínimo ¥ 5.000 sem imposto por loja/dia, recibo único, sem saco lacrado; pagar em conta global em JPY; guardar embalagens originais até KIX). Faça o check-in online do voo de volta 24h antes.",
    "mapNome": "Don Quijote Dotonbori",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Don+Quijote+Dotonbori+Osaka",
    "coords": [
     34.6694,
     135.5028
    ]
   },
   {
    "h": "19:00",
    "a": "Jantar de despedida em Dotonbori + organizar mala (Nankai Rapi:t D21) e recibos Tax-Free",
    "como": "Última noite em Osaka. Organize mala grande (segue com você amanhã no Nankai Rapi:t sem Takkyubin), passaporte físico, recibos e compras Tax-Free acessíveis na mala/mochila para validação em KIX antes do check-in.",
    "mapNome": "Dotonbori (Osaka)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Dotonbori+Osaka",
    "coords": [
     34.6687,
     135.5013
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Castelo de Himeji (coberto pelo Passe)",
    "url": "https://www.google.com/maps/search/?api=1&query=Himeji+Castle+Hyogo"
   },
   {
    "nome": "Jardim Koko-en (Himeji)",
    "url": "https://www.google.com/maps/search/?api=1&query=Koko-en+Garden+Himeji"
   },
   {
    "nome": "Kushikatsu Daruma Namba",
    "url": "https://www.google.com/maps/search/?api=1&query=Kushikatsu+Daruma+Namba+Osaka"
   },
   {
    "nome": "Don Quijote Dotonbori",
    "url": "https://www.google.com/maps/search/?api=1&query=Don+Quijote+Dotonbori+Osaka"
   },
   {
    "nome": "BicCamera Namba",
    "url": "https://www.google.com/maps/search/?api=1&query=BicCamera+Namba+2-10-1+Sennichimae+Osaka"
   },
   {
    "nome": "Dotonbori (Osaka)",
    "url": "https://www.google.com/maps/search/?api=1&query=Dotonbori+Osaka"
   }
  ],
  "alertaTaxFree": "Sem saco lacrado (regra 2026+): cada recibo é validado como bloco único. Separe no caixa o que vai consumir no Japão das compras Tax-Free, guarde embalagens originais e mantenha tudo acessível na mala/mochila para a conferência em KIX no D21 antes do despacho.",
  "plataforma": "Sanyo Shinkansen (Himeji) · Namba",
  "saidaEstacao": "Himeji Station: Central/North Exit (caminhada plana ~15–20 min até o castelo) · Namba: Saídas 7 / 5.",
  "stationBanner": {
   "saida": "Himeji Station: Central/North Exit (15–20 min a pé em linha reta) · Namba: Saídas 7 / 5",
   "lockers": "Mala grande fica no hotel em Namba (a 2 min da Nankai Namba p/ embarque no D21 — sem Takkyubin)",
   "trem": "Metrô Midosuji (Namba → Shin-Osaka, ~15 min) + Sanyo Shinkansen (último dia do Area Pass, ~30 min) ↔ Himeji"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (Namba, 07:00)",
    "detalhe": "Café rápido antes de sair às 07:30 para Himeji.",
    "horario": "07:00",
    "pagamento": "Suica / Dinheiro",
    "url": ""
   },
   {
    "turno": "Almoço",
    "local": "Namba / Kushikatsu Daruma (retorno de Himeji)",
    "detalhe": "Espetinhos crocantes ou ramen na volta para Namba (~¥ 1.500–2.500).",
    "horario": "13:00",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Kushikatsu+Daruma+Namba+Osaka"
   },
   {
    "turno": "Jantar",
    "local": "Dotonbori (última noite em Osaka)",
    "detalhe": "Ramen, gyoza ou takoyaki de despedida antes de fechar a mala.",
    "horario": "19:00",
    "pagamento": "Cartão / Dinheiro",
    "url": "https://www.google.com/maps/search/?api=1&query=Dotonbori+Osaka"
   }
  ],
  "rotaGuia": "Último dia do Kansai-Hiroshima Area Pass: saia às 07:30 para o Castelo de Himeji + Koko-en (combo ¥ 2.600) e volte às ~13:00 para compras finais em Namba. Organize a mala à noite para ir direto no Nankai Rapi:t até KIX no D21."
 },
 {
  "dia": 21,
  "base": "Voo",
  "foco": "Retorno (13/11) — Osaka → KIX → Brasil (chegada 14/11)",
  "risco": "baixo",
  "hotel": "—",
  "hotelEnd": "—",
  "transporte": "Nankai Limited Express Rapi:t (~34–38 min; ¥ 1.670 na estação — reajuste abr/2026 — ou ¥ 1.410 no Rapi:t Digital Ticket online) ou Airport Express (~44–45 min) · voo internacional",
  "horarios": "Check-out Namba 07:00 · Nankai Rapi:t ~07:30 · Chegada KIX ~08:10 · Tax-Free 08:30 (chegar 3h30 antes do voo)",
  "atrHorarios": "Procedimento tax-free na saída (conferir instruções da loja e sinalização de KIX)",
  "refeicoes": "Café: konbini / padaria local (hotéis sem café incluso) · Refeições: voo",
  "pagamento": "Cartão + IC card.",
  "passes": "Trecho avulso.",
  "planoB": "Acionar seguro viagem em caso de atraso aéreo.",
  "cortar": "Compras de última hora se fila de imigração/alfândega apertar.",
  "manter": "Ordem: levar a mala no Nankai Rapi:t até KIX → validar passaporte e todos os bens Tax-Free no quiosque ou Visit Japan Web ANTES do check-in (tela verde = liberado; vermelha = inspeção física) → check-in, despacho da mala, segurança e embarque.",
  "dica": "Fluxo único sem Takkyubin: leve a mala grande no trem Nankai Rapi:t (Nankai Namba fica a 2 min do hotel, 34–38 min direto até KIX). Regra Tax-Free do recibo único (01/11/2026+): mínimo ¥ 5.000 (sem imposto) por loja/dia, sem saco lacrado e sem distinção gerais/consumíveis; cada recibo é validado como bloco único (se consumir ou perder 1 único item da nota no Japão, o recibo inteiro perde o reembolso). O caixa cobrou +10% na hora e o reembolso cai dias depois da validação em KIX (quiosque ou Visit Japan Web antes do check-in: tela verde = liberado; vermelha = inspeção física com embalagens originais). Compras D21: KIX Duty-Free (whisky japonês e snacks; respeite cota aérea de US$ 1.000 + até 12L de bebidas).",
  "notaExcel": "Embarque KIX 13/11/2027; chegada Brasil dom 14/11/2027.",
  "koyo": null,
  "tag": null,
  "food": 2000,
  "transp": 2000,
  "ingressos": 0,
  "hotelYen": 0,
  "compras": 6000,
  "dinheiro": 1500,
  "reservas": [
   {
    "item": "Check-in online do voo de volta",
    "canal": "App da companhia aérea",
    "url": "",
    "prazo": "24h antes do embarque (12/11)",
    "urgencia": "alta",
    "status": "A reservar"
   }
  ],
  "cron": [
   {
    "h": "07:00",
    "a": "Café e check-out no Sotetsu Fresa Inn Osaka-Namba",
    "como": "Conferir cofre, tomadas, passaporte físico, mala grande (segue com você no Nankai Rapi:t) e todas as compras/embalagens originais dos recibos Tax-Free.",
    "mapNome": "Sotetsu Fresa Inn Osaka-Namba",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Osaka-Namba+1-6-5+Nambanaka+Osaka",
    "coords": [
     34.6648,
     135.4998
    ]
   },
   {
    "h": "07:30",
    "a": "Nankai Namba → KIX de Nankai Rapi:t com a mala (~34–38 min)",
    "como": "Caminhe apenas ~2 min do hotel até a Nankai Namba Station (North Exit, com elevadores/escadas rolantes). Pegue o Limited Express Rapi:t (~34–38 min; ¥ 1.670 na estação — reajuste abr/2026 — ou ¥ 1.410 no Rapi:t Digital Ticket online, com assento reservado e bagageiro amplo) ou Airport Express (~45 min).",
    "mapNome": "Nankai Namba Station",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Nankai+Namba+Station+Osaka",
    "coords": [
     34.6645,
     135.5018
    ]
   },
   {
    "h": "08:10",
    "a": "Chegada direta ao Terminal 1 de KIX (com a mala em mãos)",
    "como": "Desembarque na estação KIX e atravesse direto para o Terminal 1 (elevador para o 4º andar — Departures). Como a mala veio com você no trem, não há retirada em balcão Yamato — siga direto para a conferência Tax-Free antes do check-in!",
    "mapNome": "Aeroporto Internacional de Kansai (KIX)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kansai+International+Airport+KIX",
    "coords": [
     34.432,
     135.2304
    ]
   },
   {
    "h": "08:30",
    "a": "Conferência alfandegária Tax-Free (antes de despachar bagagem)",
    "como": "Chegue ao aeroporto 3h30 antes do voo real no sábado. Valide o passaporte no quiosque alfandegário ou via Visit Japan Web ANTES do check-in e do despacho da mala: tela verde = liberado; tela vermelha = inspeção física (apresente os itens e embalagens originais do recibo único). Se consumir ou faltar 1 item da nota, o recibo inteiro perde o reembolso dos +10% cobrados na compra (que cai dias depois da validação).",
    "mapNome": "KIX International Departures",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kansai+International+Airport+Terminal+1",
    "coords": [
     34.4349,
     135.2439
    ]
   },
   {
    "h": "09:15",
    "a": "Check-in da cia aérea, despacho da mala e imigração",
    "como": "Após concluir a confirmação alfandegária e seguir a orientação de devolução da loja, faça check-in, despacho, segurança e imigração com margem.",
    "mapNome": "Aeroporto Internacional de Kansai (KIX)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kansai+International+Airport+KIX",
    "coords": [
     34.432,
     135.2304
    ]
   },
   {
    "h": "13:00",
    "a": "Embarque KIX → GRU (chegada Brasil dom 14/11)",
    "como": "Duty-free de KIX se quiser whisky/snacks (respeitando cota aérea Brasil de US$ 1.000 + até 12L de bebidas). Pouso em GRU domingo 14/11.",
    "mapNome": "Aeroporto Internacional de Kansai (KIX)",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Kansai+International+Airport+KIX",
    "coords": [
     34.432,
     135.2304
    ]
   }
  ],
  "mapLinks": [
   {
    "nome": "Aeroporto Internacional de Kansai (KIX)",
    "url": "https://www.google.com/maps/search/?api=1&query=Kansai+International+Airport+KIX"
   }
  ],
  "transicaoVoo": "Horários do D21 são metas de planejamento; ajuste ao horário real do bilhete garantindo chegada a KIX 3h30 antes do embarque no sábado para a validação alfandegária Tax-Free (antes do check-in).",
  "plataforma": "Nankai Rapi:t → KIX",
  "saidaEstacao": "Nankai Namba Station (North Exit a 2 min do hotel → 2º/3º andar, plataformas diretas para KIX).",
  "stationBanner": {
   "saida": "Nankai Namba Station (North Exit a 2 min do hotel → plataformas diretas para KIX)",
   "lockers": "Não precisa de locker nem balcão Yamato: você leva a mala direto no Nankai Rapi:t até o Terminal 1 de KIX",
   "trem": "Nankai Rapi:t (~34–38 min; ¥ 1.670 estação ou ¥ 1.410 Rapi:t Digital Ticket online) ou Airport Express (~44–45 min)"
  },
  "mealsRich": [
   {
    "turno": "Café da manhã",
    "local": "Konbini / padaria local (Namba, 07:00)",
    "detalhe": "Último café da manhã em Osaka antes do trem.",
    "horario": "07:00",
    "pagamento": "Suica",
    "url": ""
   },
   {
    "turno": "Almoço / Lanche",
    "local": "Aeroporto KIX (após imigração)",
    "detalhe": "Gastar últimas moedas de ienes em snacks/bebidas antes do embarque.",
    "horario": "10:45–12:30",
    "pagamento": "Suica / Dinheiro / Cartão",
    "url": "https://www.google.com/maps/search/?api=1&query=Kansai+International+Airport+KIX"
   },
   {
    "turno": "Refeições",
    "local": "Serviço de bordo (voo KIX → GRU)",
    "detalhe": "Incluso na passagem internacional.",
    "horario": "Em voo",
    "pagamento": "Incluso",
    "url": ""
   }
  ],
  "rotaGuia": "Siga com a mala direto no Nankai Rapi:t de Nankai Namba até KIX (~34–38 min). Passe na validação Tax-Free (quiosque ou Visit Japan Web: tela verde = liberado; vermelha = inspeção física) antes de despachar a bagagem.",
  "alertaTaxFree": "Antes de despachar a mala em KIX, valide no quiosque ou Visit Japan Web (tela verde = liberado; vermelha = inspeção física). Regra do recibo único: guarde embalagens originais; se faltar 1 item da nota, o recibo inteiro perde o reembolso dos +10% pagos na loja."
 }
];
const HOTEIS = [
 {
  "cidade": "Tóquio",
  "nome": "Sotetsu Fresa Inn Ginza-Sanchome",
  "end": "3-8-4 Ginza, Chuo-ku, Tokyo 104-0061, Japan",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza-Sanchome+3-8-4+Ginza+Tokyo",
  "noites": 9,
  "obs": "Base 1 (D1–D9 · 9 noites); Cenário A: ¥ 10.000/noite por pessoa (quarto duplo ÷ 2). Shukuhaku-zei 2027 Tóquio (a partir de 01/04/2027): isento < ¥ 13.000; 3% a partir de ¥ 13.000 → Cenário A = ¥ 0 no check-in. Saídas: Higashi-Ginza Saída A8 (2 min), Ginza Saída A13 (3 min), Ginza-itchome Saída 10 (3 min). Reservar para 2 adultos exclusivamente em categoria TWIN (2 camas, 17–18 m²); evitar Standard Double (11,8–13 m²), apertado para 2 adultos e malas abertas.",
  "jpName": "相鉄フレッサイン 銀座三丁目",
  "jpAddr": "〒104-0061 東京都中央区銀座3-8-4"
 },
 {
  "cidade": "Quioto",
  "nome": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma",
  "end": "160 Dojisyacho, Shimogyo-ku, Kyoto 600-8421, Japan",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Kyoto-Shijo+Karasuma+160+Dojisyacho+Kyoto",
  "noites": 6,
  "obs": "Base 2 (D10–D15 · 6 noites); Cenário A: ¥ 9.000/noite por pessoa (quarto duplo ÷ 2). Shukuhaku-zei Quioto (desde 03/2026, sem isenção, paga no check-in): ¥ 200 (<¥ 6k), ¥ 400 (¥ 6k–19.999), ¥ 1.000 (¥ 20k–49.999) → 6 noites = ¥ 2.400. Enviar e-mail confirmando recebimento da mala Takkyubin (D8 com entrega agendada 02/11). Saída: metrô Shijo / Hankyu Karasuma Saídas 24 ou 26. Reservar para 2 adultos exclusivamente em categoria TWIN (2 camas, 17–18 m²); evitar Standard Double (11,8–13 m²), apertado para 2 adultos e malas abertas.",
  "jpName": "相鉄フレッサイン 京都四条烏丸",
  "jpAddr": "〒600-8421 京都市下京区綾小路通烏丸西入童侍者町160"
 },
 {
  "cidade": "Osaka",
  "nome": "Sotetsu Fresa Inn Osaka-Namba",
  "end": "1-6-5 Nambanaka, Naniwa-ku, Osaka 556-0011, Japan",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Osaka-Namba+1-6-5+Nambanaka+Osaka",
  "noites": 5,
  "obs": "Base 3 (D16–D20 · 5 noites); Cenário A: ¥ 8.500/noite por pessoa (quarto duplo ÷ 2). Shukuhaku-zei Osaka (paga no check-in): isento < ¥ 5.000, ¥ 200 (¥ 5k–14.999), ¥ 400 (¥ 15k–19.999) → 5 noites = ¥ 1.000. Enviar e-mail confirmando recebimento da mala Takkyubin (D15). Saídas: Metrô Namba Saída 7 (1 min) / Saída 5 com escada rolante (2 min) / Nankai Namba North Exit (2 min p/ Rapi:t KIX). Reservar para 2 adultos exclusivamente em categoria TWIN (2 camas, 17–18 m²); evitar Standard Double (11,8–13 m²), apertado para 2 adultos e malas abertas.",
  "jpName": "相鉄フレッサイン 大阪なんば駅前",
  "jpAddr": "〒556-0011 大阪府大阪市浪速区難波中1-6-5"
 }
];

const HOTEIS_ALT = [
 {
  "cidade": "Tóquio · Akasaka",
  "nome": "Sotetsu Fresa Inn Tokyo-Akasaka",
  "faixa": "~¥ 17.000–22.000/noite (÷2: ~¥ 8.500–11.000)",
  "logistica": "2 min da Estação Akasaka (Chiyoda) e 6 min de Akasaka-Mitsuke (Ginza/Marunouchi). Bairro plano, restaurantes 24h baratos e acesso direto a Shibuya, Ginza e Shinjuku.",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Tokyo+Akasaka"
 },
 {
  "cidade": "Tóquio · Akasaka",
  "nome": "Henn na Hotel Tokyo Akasaka",
  "faixa": "~¥ 17.000–22.000/noite (÷2: ~¥ 8.500–11.000)",
  "logistica": "4 min de Akasaka-Mitsuke (baldeação expressa no mesmo andar). Excelente custo-benefício fora do barulho de Kabukicho.",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Henn+na+Hotel+Tokyo+Akasaka"
 },
 {
  "cidade": "Tóquio · Ginza",
  "nome": "Sotetsu Fresa Inn Ginza-Nanachome",
  "faixa": "~¥ 18.000–23.000/noite (÷2: ~¥ 9.000–11.500)",
  "logistica": "Alternativa colada ao titular Ginza-Sanchome: 5 min de Higashi-Ginza (Asakusa direta de Narita/Haneda) e fácil acesso à Tokyo Station.",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Sotetsu+Fresa+Inn+Ginza+Nanachome"
 },
 {
  "cidade": "Tóquio · Ginza / Kyobashi",
  "nome": "Hotel Sardonyx Tokyo / APA Ginza Takaracho",
  "faixa": "~¥ 17.000–21.000/noite (÷2: ~¥ 8.500–10.500)",
  "logistica": "10 min a pé da Tokyo Station; excelente para D10 (Shinkansen) e linha Ginza para Asakusa/Shibuya. Quartos compactos.",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Hotel+Sardonyx+Tokyo"
 },
 {
  "cidade": "Quioto · Kyoto Station",
  "nome": "Hotel Keihan Kyoto Grande / APA Kyoto Ekimae",
  "faixa": "~¥ 16.000–20.000/noite (÷2: ~¥ 8.000–10.000)",
  "logistica": "Colado na Kyoto Station: zero baldeação na chegada do Shinkansen (D10), bate-volta Nara (D14) e saída p/ Osaka (D16).",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Hotel+Keihan+Kyoto+Grande"
 },
 {
  "cidade": "Quioto · Shijo Karasuma",
  "nome": "Daiwa Roynet Hotel Kyoto Shijo Karasuma",
  "faixa": "~¥ 17.500–22.000/noite (÷2: ~¥ 8.750–11.000)",
  "logistica": "Quartos um pouco mais espaçosos (melhor p/ viajante grande + malas abertas), a 1 min do metrô Shijo e 10 min de Nishiki Market. Priorizar sobre o Sotetsu em Quioto se a diferença for <= ¥ 1.500/noite por pessoa (quarto e banheiro maiores).",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Daiwa+Roynet+Hotel+Kyoto+Shijo+Karasuma"
 },
 {
  "cidade": "Osaka · Namba / Nippombashi",
  "nome": "SOTETSU GRAND FRESA OSAKA-NAMBA",
  "faixa": "~¥ 15.000–19.000/noite (÷2: ~¥ 7.500–9.500)",
  "logistica": "Alternativa ao Fresa Inn Osaka-Namba: a 2 min de Nippombashi e poucos minutos a pé de Dotonbori e Kuromon Market.",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=SOTETSU+GRAND+FRESA+OSAKA-NAMBA"
 },
 {
  "cidade": "Osaka · Shin-Osaka",
  "nome": "Via Inn Shin-Osaka / Hotel Shin-Osaka",
  "faixa": "~¥ 14.000–18.000/noite (÷2: ~¥ 7.000–9.000)",
  "logistica": "Opção econômica colada no Shinkansen (D19 Hiroshima) e JR direto p/ USJ (D17). Menos agito noturno que Namba.",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=Via+Inn+Shin-Osaka"
 }
];

const SAQUE_ESTRATEGIA = {
 totalGuiaYen: 65000,
 etapas: [
  {"titulo": "Saque 1 · D1 (Aeroporto Narita / 7-Eleven)", "valor": "¥ 25.000", "detalhe": "Use caixa 7-Bank (7-Eleven) ou Lawson Bank. Taxa fixa ~¥ 110–220 por saque. SEMPRE selecione 'Charge in JPY' (nunca aceitar conversão em BRL/DCC!). Cobre D1–D9 (templos, Houtou Fudou, recarga inicial Welcome Suica físico (¥ 0 depósito))."},
  {"titulo": "Saque 2 · D10 (Quioto · 7-Eleven / JP Bank)", "valor": "¥ 25.000", "detalhe": "Quioto e Nara têm mais templos, mercados (Nishiki) e restaurantes tradicionais que preferem espécie. Faça 1 saque consolidado em vez de vários saques pequenos para evitar taxas repetidas."},
  {"titulo": "Saque 3 (Opcional) · D16 (Osaka)", "valor": "¥ 10.000–15.000", "detalhe": "Só saque se o saldo físico cair abaixo de ¥ 8.000 (meta total: 2× ¥ 25.000 + 1 opcional de ¥ 10.000–15.000 = ¥ 65.000, evitando sobra no D21). Osaka aceita cartão/Suica quase em todo lugar."},
  {"titulo": "Zeragem D18–D21 (Não sobrar dinheiro nem Suica!)", "valor": "Regra de saída KIX", "detalhe": "ATENÇÃO: Welcome Suica / Suica físico (JR East) NÃO tem reembolso em Osaka/KIX (área JR West)! A partir do D18, recarregue o Welcome Suica físico apenas de ¥ 500 em ¥ 500 (no iPhone com Apple Wallet, recarregue sob demanda). Nos D20–D21, gaste todas as moedas/notas e o resto do Suica em konbinis ou no Duty Free de KIX (eles aceitam pagamento misto: entrega toda a espécie/Suica e paga a diferença no cartão!)."}
 ]
};

const MALAS_BIG_TALL = {
 setupIda: "1 Mochila diária (25–30L · até 10 kg na cabine) + 1 Mala média/grande despachada (23 kg, saindo com apenas 55–60% ocupada = ~40% livre para compras).",
 setupVolta: "Se comprar roupas 3L–5L, tênis 29–30 cm e eletrônicos: usar sacola dobrável reforçada na cabine OU comprar 1 mala nova barata no D18/D20 em Osaka (segue no Nankai Rapi:t até KIX no D21!). Regra Tax-Free (2026+): recibo único, sem saco lacrado; guarde embalagens originais acessíveis até a alfândega em KIX.",
 custos: [
  {"item": "2× Takkyubin (D8 e D15 · mala até 160 cm)", "valor": "~¥ 2.500 cada (~¥ 5.000 total)"},
  {"item": "Mala nova barata — Ginza Karen (Asakusa/Nihonbashi)", "valor": "~¥ 5.500–8.500 (melhor preço em Tóquio)"},
  {"item": "Mala nova — MEGA Don Quijote (Shibuya / Dotonbori)", "valor": "~¥ 6.500–12.000 (Tax-Free 2026+ ≥ ¥ 5.000 sem imposto; recibo único; reembolso pós-KIX)"},
  {"item": "Mala nova — BicCamera / Yodobashi (Namba / Akihabara)", "valor": "~¥ 9.000–16.000 (mais opções rígidas 4 rodas)"},
  {"item": "Regra Shinkansen (malas > 160 cm A+L+P)", "valor": "Reserva de assento com bagageiro grátis no SmartEX (multa ¥ 1.000 sem reserva)"}
 ],
 lojasBigTall: [
  {"local": "Sakazen Shinjuku / Shibuya / Ikebukuro (Tóquio · D8)", "dica": "Especialista em 3L–8L (camisetas, jaquetas, calças e marcas esportivas). Lojas comuns no Japão param no XL japonês (= G apertado no Brasil)."},
  {"local": "Uniqlo Online JP (Retirar na loja em 1–2 dias)", "dica": "Lojas físicas da Uniqlo param em XL, mas o site/app entrega tamanhos 2XL–4XL grátis para retirada na loja mais próxima."},
  {"local": "Grand-Back / Foel Namba & Umeda (Osaka · D18)", "dica": "Alternativa Big & Tall em Osaka (2L–6L) caso queira comprar mais roupas no dia de respiro D18."},
  {"local": "ABC-MART Grand Stage (Shibuya D2 / Shinsaibashi D18) + Atmos + Nike Harajuku", "dica": "Maioria das lojas para em 28 cm. Peça direto em cm: '29cm / 29.5cm / 30cm (ni-juu-kyuu / san-juu senchi)'."}
 ]
};

const TAKKYUBIN_CARDS = [
 {
  dia: 'D8 à noite (após Sakazen)',
  rota: 'Tóquio → Quioto',
  checkin: 'Entrega agendada (Otodoke kiboubi): 02/11/2027 · deixar na recepção na noite de 31/10 (coleta manhã 01/11)',
  hotel: 'Sotetsu Fresa Inn Kyoto-Shijo Karasuma',
  jp: 'この荷物を次のホテルへ送りたいです（宅急便）\nお届け希望日：2027年11月2日\n\n宛先：相鉄フレッサイン 京都四条烏丸\n〒600-8421 京都府京都市下京区綾小路通烏丸西入童侍者町160\nチェックイン日：2027年11月2日',
  romaji: 'Kono nimotsu o tsugi no hoteru e okuritai desu (Takkyubin) · Otodoke kiboubi: 02/11/2027 · Sotetsu Fresa Inn Kyoto-Shijo Karasuma'
 },
 {
  dia: 'D15 (07/11)',
  rota: 'Quioto → Osaka',
  checkin: 'Check-in: 08/11/2027',
  hotel: 'Sotetsu Fresa Inn Osaka-Namba',
  jp: 'この荷物を次のホテルへ送りたいです（宅急便）\n\n宛先：相鉄フレッサイン 大阪なんば駅前\n〒556-0011 大阪府大阪市浪速区難波中1-6-5\nチェックイン日：2027年11月8日',
  romaji: 'Kono nimotsu o tsugi no hoteru e okuritai desu (Takkyubin) · Sotetsu Fresa Inn Osaka-Namba · Check-in 08/11/2027'
 }
];

const BAGAGEM_ESTRATEGIA = [
 {"etapa": "Regra de espaço na saída do Brasil", "detalhe": "Sair do Brasil com a mala grande ocupando no máximo 55%–60% do volume (roupas para 6–7 dias em sacos organizadores), reservando ~40% de espaço livre para roupas 3L–5L, tênis 29–30 cm, eletrônicos e lembrancinhas."},
 {"etapa": "Onde comprar malas baratas (se precisar de volume extra)", "detalhe": "Em Tóquio e Osaka, procure Ginza Karen (Asakusa/Nihonbashi), Don Quijote (Dotonbori/Shinjuku), BicCamera e Yodobashi Camera — compras elegíveis a Tax-Free (≥ ¥ 5.000 sem imposto por loja/dia; recibo único; reembolso cai após validação em KIX). Para economizar mais, avalie levar uma mala vazia dentro de outra desde o Brasil."},
 {"etapa": "Lavanderias programadas (3 ciclos)", "detalhe": "Lavar roupa nas coin laundries dos hotéis: Bloco D6–D9 no dia chuvoso (padrão D8, Tóquio), Dia 15 (Quioto) e Dia 18 (Osaka) — ¥ 500 a ¥ 800 por ciclo lavar+secar (referência)."},
 {"etapa": "Dia 8 à noite (após Sakazen · Tóquio → Quioto) — Takkyubin 1 (~¥ 2.500)", "detalhe": "Após voltar das compras na Sakazen (3L–5L), acomodar as roupas novas na mala grande e entregar na recepção do Sotetsu Fresa Inn Ginza-Sanchome na noite do D8 (coleta sai na manhã do D9 sem conflitar com Kawaguchiko 06:45). Pedir entrega agendada ('otodoke kiboubi') para 02/11/2027 (D10) no Sotetsu Fresa Inn Kyoto-Shijo Karasuma e manter embalagens Tax-Free preservadas até KIX."},
 {"etapa": "Dia 15 (Quioto → Osaka) — Takkyubin 2 (~¥ 2.500)", "detalhe": "Após o 2º ciclo de lavanderia, despachar a mala grande para o Sotetsu Fresa Inn Osaka-Namba (confirmar recebimento por e-mail), chegando leve à base de Osaka e ao USJ (D17)."},
 {"etapa": "Dia 19 (Hiroshima + Miyajima)", "detalhe": "Manter a mala grande em Osaka durante o bate-volta com o Kansai-Hiroshima Area Pass (ativado no D16)."},
 {"etapa": "Dias 20 e 21 (Osaka → KIX → Brasil) — Sem Takkyubin (Nankai Rapi:t)", "detalhe": "SEM Takkyubin para KIX: no D21, leve a mala grande direto no trem Nankai Rapi:t (estação Nankai Namba fica a 2 min do hotel, 34–38 min direto até KIX, economiza ¥ 2.500 e mantém os itens Tax-Free acessíveis!). Em KIX, ANTES do check-in: 1) Validação Tax-Free no quiosque/Visit Japan Web (tela verde = liberado; vermelha = inspeção física) → 2) Check-in e despacho. Cota aérea Brasil: US$ 1.000 + até 12L de bebidas."},
 {"etapa": "Coin Lockers (guarda-volumes nas estações)", "detalhe": "Nos dias de transição (D1, D10, D16, D21) ou antes do check-in às 14:00–15:00, use os armários digitais de Tokyo Station/Ginza, Kyoto Station e Namba (pagos direto com Suica/ICOCA ou moedas de ¥ 100) para circular sem peso."}
];

const CHECKLIST = [
 {"item": "Passaporte eletrônico válido (físico obrigatório p/ tax-free)", "cat": "Documentos", "pri": "Essencial", "qtd": "1 un", "ico": "doc", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Preparar Visit Japan Web (opcional; QR Code)", "cat": "Documentos", "pri": "Essencial", "qtd": "1 un", "ico": "qr", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Apólice do seguro viagem (impressa e offline)", "cat": "Documentos", "pri": "Essencial", "qtd": "1 un", "ico": "shield", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Comprovantes de voos, 3 hotéis e ingressos/passes", "cat": "Documentos", "pri": "Essencial", "qtd": "Pasta offline", "ico": "doc", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Cartão internacional principal + reserva", "cat": "Documentos", "pri": "Essencial", "qtd": "2 cartões", "ico": "card", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Cartão IC: Welcome Suica físico no aeroporto (Android int.) ou Suica no Apple Wallet (iPhone)", "cat": "Documentos", "pri": "Essencial", "qtd": "1 por pessoa", "ico": "card", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Dinheiro para emergência / saque ATM 7-Bank na chegada", "cat": "Documentos", "pri": "Essencial", "qtd": "Conforme plano", "ico": "cash", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Camisetas básicas / segunda pele leve (para camadas)", "cat": "Roupas", "pri": "Essencial", "qtd": "6 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Camisas de manga longa ou suéter leve", "cat": "Roupas", "pri": "Essencial", "qtd": "2 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Moletom ou fleece médio (manhãs frias ~12 °C)", "cat": "Roupas", "pri": "Essencial", "qtd": "1 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Jaqueta corta-vento impermeável ou parka leve", "cat": "Roupas", "pri": "Essencial", "qtd": "1 un", "ico": "rain", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Calças confortáveis (jeans/sarja/tactel)", "cat": "Roupas", "pri": "Essencial", "qtd": "3 un (1 no corpo)", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Bermuda ou calça leve para dormir no hotel", "cat": "Roupas", "pri": "Recomendado", "qtd": "1 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Cuecas (lavar nos Dias 8, 15 e 18)", "cat": "Roupas", "pri": "Essencial", "qtd": "7 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Meias acolchoadas de caminhada (20.000+ passos)", "cat": "Roupas", "pri": "Essencial", "qtd": "7 pares", "ico": "shoe", "momento": "Mala despachada (antes do voo)"},
 {"item": "Tênis principal já amaciado (29–30 cm)", "cat": "Roupas", "pri": "Essencial", "qtd": "1 par (no pé)", "ico": "shoe", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "2º par de tênis 29–30 cm reserva já amaciado (revezar em parques)", "cat": "Roupas", "pri": "Essencial", "qtd": "1 par (na mala)", "ico": "shoe", "momento": "Mala despachada (antes do voo)", "desc": "Crítico p/ pé 29–30 cm: se molhar ou machucar, é difícil achar tamanho grande de emergência no Japão."},
 {"item": "Roupas 3L–5L do Brasil para 7 dias (camadas Out/Nov: 10–21 °C)", "cat": "Roupas", "pri": "Essencial", "qtd": "6–7 dias · 55% mala", "ico": "bag", "momento": "Mala despachada (antes do voo)", "desc": "Lojas comuns no Japão param no XL pequeno. Leve o essencial do seu tamanho e lave no D8, D15 e D18 para deixar ~40% da mala livre."},
 {"item": "Chinelo leve ou sandália para quarto/banho", "cat": "Roupas", "pri": "Recomendado", "qtd": "1 par", "ico": "shoe", "momento": "Mala despachada (antes do voo)"},
 {"item": "Gorro fino ou neck warmer leve (Kawaguchiko/Hakone)", "cat": "Roupas", "pri": "Opcional", "qtd": "1 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Curativos hidrocoloides (Compeed preventivo)", "cat": "Saúde", "pri": "Essencial", "qtd": "10–12 un", "ico": "health", "momento": "Mala despachada (antes do voo)"},
 {"item": "Kit farmácia (analgésico, antitérmico, antialérgico, antigripal)", "cat": "Saúde", "pri": "Essencial", "qtd": "1 kit", "ico": "health", "momento": "Mala despachada (antes do voo)"},
 {"item": "Desodorante antitranspirante (difícil achar forte no Japão)", "cat": "Saúde", "pri": "Essencial", "qtd": "2 un", "ico": "health", "momento": "Mala despachada (antes do voo)"},
 {"item": "Escova/pasta de dente, fio dental e barbeador", "cat": "Saúde", "pri": "Essencial", "qtd": "1 kit", "ico": "health", "momento": "Mala despachada (antes do voo)"},
 {"item": "Protetor labial + hidratante pequeno (ar seco de outono)", "cat": "Saúde", "pri": "Recomendado", "qtd": "1 kit", "ico": "health", "momento": "Mala despachada (antes do voo)"},
 {"item": "Lenços de papel de bolso + álcool em gel pequeno", "cat": "Saúde", "pri": "Essencial", "qtd": "1 kit", "ico": "health", "momento": "Mala despachada (antes do voo)"},
 {"item": "Protetor solar pequeno (Kamakura, Nara, Fuji, parques)", "cat": "Saúde", "pri": "Recomendado", "qtd": "1 un", "ico": "health", "momento": "Mala despachada (antes do voo)"},
 {"item": "Smartphone desbloqueado + eSIM contratado", "cat": "Eletrônicos", "pri": "Essencial", "qtd": "1 un", "ico": "phone", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Mapas offline (Google Maps) + Japonês offline no Tradutor", "cat": "Eletrônicos", "pri": "Essencial", "qtd": "Configurado", "ico": "phone", "momento": "Mala despachada (antes do voo)"},
 {"item": "Power bank 10k–20k mAh (sempre na mochila de mão)", "cat": "Eletrônicos", "pri": "Essencial", "qtd": "1 un", "ico": "battery", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Cabos USB-C/Lightning (mochila + cabeceira)", "cat": "Eletrônicos", "pri": "Essencial", "qtd": "2 un", "ico": "battery", "momento": "Mala despachada (antes do voo)"},
 {"item": "Carregador bivolt + adaptador tomada Tipo A (100 V)", "cat": "Eletrônicos", "pri": "Essencial", "qtd": "1 kit", "ico": "bolt", "momento": "Mala despachada (antes do voo)"},
 {"item": "Fones de ouvido (voo longo e trens)", "cat": "Eletrônicos", "pri": "Recomendado", "qtd": "1 un", "ico": "phone", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Mala grande rígida (sair com ~40% livre p/ compras)", "cat": "Bolsas", "pri": "Essencial", "qtd": "1 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Mochila diária 20–25 L (parques, bate-voltas e takkyubin)", "cat": "Bolsas", "pri": "Essencial", "qtd": "1 un", "ico": "bag", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Sacola dobrável reforçada / duffel bag para retorno", "cat": "Bolsas", "pri": "Essencial", "qtd": "1 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Sacos a vácuo / organizadores de compressão + saco roupa suja", "cat": "Bolsas", "pri": "Essencial", "qtd": "1 kit (-35% volume)", "ico": "bag", "momento": "Mala despachada (antes do voo)", "desc": "Reduz ~35% do volume de roupas grandes (3L–5L) na ida para sobrar espaço real para compras na volta."},
 {"item": "Cadeado TSA + tag de identificação na mala", "cat": "Bolsas", "pri": "Essencial", "qtd": "1 kit", "ico": "shield", "momento": "Mala despachada (antes do voo)"},
 {"item": "Balança portátil de mala (conferir peso antes de KIX)", "cat": "Bolsas", "pri": "Recomendado", "qtd": "1 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Guarda-chuva compacto dobrável", "cat": "Bolsas", "pri": "Recomendado", "qtd": "1 un", "ico": "rain", "momento": "Mala despachada (antes do voo)"},
 {"item": "Garrafa reutilizável leve (reabastecer em parques)", "cat": "Bolsas", "pri": "Opcional", "qtd": "1 un", "ico": "meal", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Saquinhos plásticos portáteis para lixo na rua (não há lixeiras)", "cat": "Bolsas", "pri": "Essencial", "qtd": "10–15 un", "ico": "bag", "momento": "Mala despachada (antes do voo)"},
 {"item": "Moedas de ¥ 100 e ¥ 500 separadas (coin lockers, templos e máquinas)", "cat": "Documentos", "pri": "Recomendado", "qtd": "Reserva diária", "ico": "cash", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Prints offline dos QR Codes (Visit Japan Web, SmartEX, Disney/USJ)", "cat": "Eletrônicos", "pri": "Essencial", "qtd": "Galeria/PDF", "ico": "qr", "momento": "Dia do embarque (mão/corpo)"},
 {"item": "Adesivos térmicos/anti-inflamatórios locais (Shippu — comprar na farmácia JP)", "cat": "Saúde", "pri": "Recomendado", "qtd": "1 caixa no JP", "ico": "health", "momento": "Mala despachada (antes do voo)"},
 {"item": "Troca de roupa completa + agasalho leve", "cat": "Roupas", "pri": "Essencial", "qtd": "1 kit", "ico": "health", "momento": "Dia do embarque (mão/corpo)", "desc": "Prevenção para conexão longa e ar-condicionado das aeronaves."},
 {"item": "¥ 25.000 em dinheiro físico (Saque 1 · notas limpas)", "cat": "Documentos", "pri": "Essencial", "qtd": "¥ 25.000", "ico": "health", "momento": "Dia do embarque (mão/corpo)", "desc": "Saque 1 no ATM 7-Bank na chegada; essencial para templos, mercados e emergências."},
 {"item": "Receita médica em inglês + laudo dos remédios", "cat": "Farmácia", "pri": "Essencial", "qtd": "1 un", "ico": "health", "momento": "Dia do embarque (mão/corpo)", "desc": "Com dosagem e substância ativa expressa (atenção às normas de entrada)."},
 {"item": "Remédios de uso contínuo (25 dias na mala de mão)", "cat": "Farmácia", "pri": "Essencial", "qtd": "25 dias", "ico": "health", "momento": "Dia do embarque (mão/corpo)", "desc": "Nunca despachar na mala grande para proteger contra imprevistos."},
 {"item": "Fone ANC (Cancelamento Ativo de Ruído) + Tampões", "cat": "Eletrônicos", "pri": "Essencial", "qtd": "1 kit", "ico": "health", "momento": "Dia do embarque (mão/corpo)", "desc": "Regulação sensorial crítica em estações movimentadas e trens em horário de pico."},
 {"item": "Colírio lubrificante", "cat": "Farmácia", "pri": "Recomendado", "qtd": "1 un", "ico": "health", "momento": "Dia do embarque (mão/corpo)", "desc": "Ar seco de outono e climatização constante no metrô de Tóquio."}
];

/** @type {Record<string, any>} */
const GUIAS = {
 links: [], compras: [], taxfree: [], sazonalidade: [], etiqueta: [],
 emergencias: [], gastronomia: [], lembrancinhas_eletronicos: [],
 contingencia: [], alfandega_brasil: [], frases_jp: [],
 regras_bagagem: [], valores_moeda_jp: [], transporte_estacoes: [], parques_vjw: []
};
let guiasLoaded = false;
let _guiasPromise = null;
/**
 * Carrega data/guias.json sob demanda (Stale-While-Revalidate via SW)
 * @returns {Promise<Record<string, any>>}
 */
function ensureGuiasLoaded() {
 if (guiasLoaded) return Promise.resolve(GUIAS);
 if (_guiasPromise) return _guiasPromise;
 _guiasPromise = fetch('./data/guias.json')
  .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
  .then(data => {
   Object.assign(GUIAS, data);
   if (typeof window.__onGuiasBaseLoaded === 'function') {
    try { window.__onGuiasBaseLoaded(data); } catch (_) {}
   }
   guiasLoaded = true;
   try {
    if (typeof activeScreen !== 'undefined') {
     if (activeScreen === 'info' && typeof renderGuias === 'function') renderGuias();
     if (activeScreen === 'hoje' && typeof renderHoje === 'function') renderHoje();
     const dm = document.getElementById('dados-modal');
     if (dm && dm.classList.contains('open') && typeof renderDados === 'function') renderDados();
    }
   } catch (_) {}
   return GUIAS;
  })
  .catch(() => GUIAS);
 return _guiasPromise;
}

const PRE_RESERVAS = [
 {
  "key": "pre-voos",
  "dia": 0,
  "base": "Voos",
  "item": "Voos multi-city (GRU → NRT 24/10 · KIX → GRU 13/11)",
  "canal": "Google Flights / Cias Aéreas",
  "url": "https://www.google.com/travel/flights",
  "prazo": "330–360 dias antes (janela JÁ ABERTA — nov/dez 2026). Comparar tarifas já com 2 malas de 23 kg inclusas (2ª mala avulsa custa US$ 100–200). Testar chegada por Haneda (GRU → HND / KIX → GRU): reduz trajeto até Ginza de ~65 min para ~30 min diretos pela Keikyu/Asakusa Line.",
  "urgencia": "critica"
 },
 {
  "key": "pre-seguro-viagem",
  "dia": 0,
  "base": "Pré-viagem",
  "item": "Seguro viagem (cobertura médica e bagagem)",
  "canal": "Seguradora / Cartão elegível (apólice offline)",
  "url": "",
  "prazo": "Até set/2027",
  "urgencia": "alta"
 },
 {
  "key": "pre-hotel-tyo",
  "dia": 1,
  "base": "Tóquio",
  "item": "Sotetsu Fresa Inn Ginza-Sanchome (9 noites · D1–D9)",
  "canal": "Site oficial / Booking (cancelamento grátis)",
  "url": "https://en.sotetsu-hotels.com/fresa-inn/ginza3/",
  "prazo": "6–9 meses antes · 2 adultos, categoria TWIN (17–18 m²; evitar Standard Double 11,8–13 m²) · Cenário A ~¥ 10k/pessoa · isento taxa Tóquio < ¥ 13k",
  "urgencia": "alta"
 },
 {
  "key": "pre-hotel-kyo",
  "dia": 10,
  "base": "Quioto",
  "item": "Sotetsu Fresa Inn Kyoto-Shijo Karasuma (6 noites · D10–D15)",
  "canal": "Site oficial / Booking + e-mail Takkyubin",
  "url": "https://sotetsu-hotels.com/en/fresa-inn/karasuma/",
  "prazo": "6–9 meses antes · 2 adultos, categoria TWIN (17–18 m²) · confirmar mala D8 p/ 02/11 + taxa Quioto ¥ 2.400",
  "urgencia": "alta"
 },
 {
  "key": "pre-hotel-osa",
  "dia": 16,
  "base": "Osaka",
  "item": "Sotetsu Fresa Inn Osaka-Namba (5 noites · D16–D20)",
  "canal": "Site oficial / Booking + e-mail Takkyubin",
  "url": "https://en.sotetsu-hotels.com/fresa-inn/namba-ekimae/",
  "prazo": "6–9 meses antes · 2 adultos, categoria TWIN (17–18 m²) · confirmar mala D15 + taxa Osaka ¥ 1.000",
  "urgencia": "alta"
 }
];

const B64_IMAGES = {
 crest: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiIgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2Ij48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImYiIHgxPSIwIiB5MT0iMCIgeDI9IjAiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNGRkZGRkYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNEQ0UzRTAiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHJ4PSIyMCIgZmlsbD0iIzExMTYxNCIvPjxjaXJjbGUgY3g9IjQ4IiBjeT0iNDYiIHI9IjI3IiBmaWxsPSIjQzgyODFFIi8+PHBhdGggZD0iTTE0LDc2IEMyNiw2OCAzOCw0NiA0NCwzOCBMNTIsMzggQzU4LDQ2IDcwLDY4IDgyLDc2IFoiIGZpbGw9InVybCgjZikiLz48cGF0aCBkPSJNMTQsNzYgTDgyLDc2IEw4Miw4MiBMMTQsODIgWiIgZmlsbD0iIzExMTYxNCIvPjxwYXRoIGQ9Ik0yMCw4MCBxNywtMyAxNCwwIHQxNCwwIHQxNCwwIHQxNCwwIiBzdHJva2U9IiNGNkY4RjciIHN0cm9rZS13aWR0aD0iMS42IiBmaWxsPSJub25lIiBvcGFjaXR5PSIuNyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+',
 tokyo: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NDAgMTYwIiB3aWR0aD0iNjQwIiBoZWlnaHQ9IjE2MCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgc2xpY2UiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0icyIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzE0MUIzRCIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiM2RDJBNTQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNFNDY4NDQiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iNjQwIiBoZWlnaHQ9IjE2MCIgZmlsbD0idXJsKCNzKSIvPjxjaXJjbGUgY3g9IjM1MCIgY3k9IjgyIiByPSIyNCIgZmlsbD0iI0U0NDQzQiIvPjxwYXRoIGQ9Ik0zMjAgMTMwQzM5NSAxMjAgNDMwIDU2IDQ1NSA0OEw0NzkgNDhDNTA2IDU2IDUzNiAxMjAgNjIwIDEzMFoiIGZpbGw9IiMzMTI1NDciLz48cGF0aCBkPSJNNDU2IDQ4TDQ3OSA0OEM0OTAgNTQgNDk2IDcwIDQ5OSA3N0w0ODcgNzNMNDc3IDc5TDQ2NSA3M0w0NTQgNzlMNDUwIDcxQzQ1MiA2NCA0NTQgNTQgNDU2IDQ4WiIgZmlsbD0iI0Y1RUFFNCIvPjxwYXRoIGQ9Ik0xOTAgMTQ4TDIwNSA2M0gyMTFMMjI2IDE0OFoiIGZpbGw9IiNFMDRCMzQiLz48cmVjdCB5PSIxMjgiIHdpZHRoPSI2NDAiIGhlaWdodD0iMzIiIGZpbGw9IiMxMTE0MjAiLz48L3N2Zz4=',
 kyoto: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NDAgMTYwIiB3aWR0aD0iNjQwIiBoZWlnaHQ9IjE2MCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgc2xpY2UiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0icyIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzJBMUIyNCIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiM5QTM5MkMiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNFQjg4NEQiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iNjQwIiBoZWlnaHQ9IjE2MCIgZmlsbD0idXJsKCNzKSIvPjxjaXJjbGUgY3g9IjE0MCIgY3k9IjYwIiByPSIyOCIgZmlsbD0iI0ZGRTZEQSIgb3BhY2l0eT0iLjkiLz48cGF0aCBkPSJNMzkwIDEzOEg0NzBMNDU2IDEyNUg0MDRaTTM5NCAxMThINDY2TDQ1NCAxMDZINDA2Wk0zOTggOThINDYyTDQ1MiA4N0g0MDhaTTQwNCA3OEg0NTZMNDQ4IDY4SDQxMloiIGZpbGw9IiMyNDE0MTMiLz48cmVjdCB4PSI0MjgiIHk9IjM0IiB3aWR0aD0iNCIgaGVpZ2h0PSIzNiIgZmlsbD0iIzI0MTQxMyIvPjxyZWN0IHk9IjEzOCIgd2lkdGg9IjY0MCIgaGVpZ2h0PSIyMiIgZmlsbD0iIzFBMTEwRiIvPjwvc3ZnPg==',
 osaka: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NDAgMTYwIiB3aWR0aD0iNjQwIiBoZWlnaHQ9IjE2MCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgc2xpY2UiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0icyIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzBCMTIzMCIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMxRDJCNjMiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM1NjM4NzgiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iNjQwIiBoZWlnaHQ9IjE2MCIgZmlsbD0idXJsKCNzKSIvPjxjaXJjbGUgY3g9IjUyMCIgY3k9IjQ4IiByPSIxOCIgZmlsbD0iI0ZGRjZENCIvPjxwYXRoIGQ9Ik0yMzAgMTQyTDI1MCAxMTJIMzkwTDQxMCAxNDJaIiBmaWxsPSIjM0IzRjVDIi8+PHJlY3QgeD0iMjcwIiB5PSI3NCIgd2lkdGg9IjEwMCIgaGVpZ2h0PSIzOCIgZmlsbD0iI0YxRUVFNCIvPjxwYXRoIGQ9Ik0yNTQgNzRRMzIwIDU2IDM4NiA3NFpNMjY2IDU2UTMyMCA0MiAzNzQgNTZaIiBmaWxsPSIjMkY3RjZCIi8+PHJlY3QgeT0iMTQyIiB3aWR0aD0iNjQwIiBoZWlnaHQ9IjE4IiBmaWxsPSIjMEEwRTI2Ii8+PC9zdmc+'
};

